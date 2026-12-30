import { asShip, shippingCost } from "@/lib/pricing";
import { asCur } from "@/lib/currency";
import { NextResponse } from "next/server";
import { COMMISSION } from "@/lib/affiliate";
import type Stripe from "stripe";
import { createClient as createAdmin } from "@supabase/supabase-js";
import { stripe, webhookSecret } from "@/lib/stripe/server";
import { SUPABASE_URL } from "@/lib/supabase/config";
import { sendOrderConfirmation } from "@/lib/email/send";
import { inviteEveReview } from "@/lib/email/eveReview";
import { decodeItems } from "@/lib/cart";

export const runtime = "nodejs";

export async function POST(req: Request) {
  const raw = await req.text();
  const secret = webhookSecret();
  const sig = req.headers.get("stripe-signature");

  // Prefer the signature; if it can't be checked (missing/mismatched secret), fetch the event
  // straight from Stripe by id so a forged payload can never create an order.
  let event: Stripe.Event | null = null;
  if (secret && sig) {
    try {
      event = stripe().webhooks.constructEvent(raw, sig, secret);
    } catch {
      event = null;
    }
  }
  if (!event) {
    try {
      const id = (JSON.parse(raw) as { id?: string }).id;
      if (!id || !/^evt_[A-Za-z0-9]+$/.test(id)) throw new Error("no id");
      event = await stripe().events.retrieve(id);
    } catch {
      return NextResponse.json({ error: "unverified event" }, { status: 400 });
    }
  }

  if (event.type === "payment_intent.succeeded") {
    // always read the live PaymentIntent from Stripe
    const pi = await stripe().paymentIntents.retrieve((event.data.object as Stripe.PaymentIntent).id);
    if (pi.metadata.product === "eveholm") {
      // Saves the order on Eveholm's side even when the buyer never gets back to the thank-you page.
      if (pi.client_secret && pi.livemode) {
        const saved = await fetch("https://quzehjbasgalunchumfg.supabase.co/rest/v1/rpc/eve_card_order", {
          method: "POST", headers: { apikey: "sb_publishable_s4JZ4cyo_B06q1mxmkEuLQ_nAfNwiXV", "Content-Type": "application/json" },
          body: JSON.stringify({ session_id: pi.client_secret }), signal: AbortSignal.timeout(15000),
        }).then((r) => r.ok).catch(() => false);
        if (!saved) console.error("webhook: eveholm order not saved", pi.id);
      }
      // The rest of a reservation is paid: close the reservation so its link can't charge twice.
      if (/^pi_[A-Za-z0-9]+$/.test(pi.metadata.balance_for ?? "")) await stripe().paymentIntents.update(pi.metadata.balance_for, { metadata: { settled: "yes" } });
      if (pi.metadata.reserve === "yes") return NextResponse.json({ received: true });
      try {
        await inviteEveReview(pi);
      } catch (e) {
        console.error("webhook: eveholm review invite failed", (e as Error).message);
        return NextResponse.json({ error: "invite" }, { status: 500 }); // Stripe will retry
      }
      return NextResponse.json({ received: true });
    }
    // the Stripe account is shared with other stores: only record It Flew! orders
    if (!["itflew", "fly-thread", "levitation-pod", "invisible-thread"].includes(pi.metadata.product ?? "")) return NextResponse.json({ received: true, ignored: true });
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
    if (!serviceKey) {
      console.error("webhook: SUPABASE_SERVICE_ROLE_KEY not set, order not saved", pi.id);
      return NextResponse.json({ received: true, saved: false });
    }
    const db = createAdmin(SUPABASE_URL, serviceKey, { auth: { persistSession: false } });
    // hosted checkout: email + shipping live on the Checkout Session
    let email = pi.receipt_email ?? "";
    let shipping: unknown = pi.shipping ?? null;
    let hostedShip: number | null = null;
    if (!email || !shipping) {
      try {
        const cs = (await stripe().checkout.sessions.list({ payment_intent: pi.id, limit: 1 })).data[0];
        email ||= cs?.customer_details?.email ?? "";
        shipping ??= cs?.collected_information?.shipping_details ?? null;
        hostedShip = cs?.shipping_cost?.amount_total ?? null;
      } catch {}
    }
    const ref = /^[A-Z0-9]{3,20}$/.test(pi.metadata.ref ?? "") ? pi.metadata.ref : null;
    const paid = pi.amount_received || pi.amount;
    const cur = asCur(pi.currency);
    const shipAmount = /^\d+$/.test(pi.metadata.ship_amt ?? "") ? Number(pi.metadata.ship_amt) : hostedShip ?? shippingCost(cur, "standard", !!ref);
    const shipMethod = pi.metadata.ship ? asShip(pi.metadata.ship) : shipAmount > shippingCost(cur, "standard", !!ref) ? "express" : "standard";
    const { error } = await db.from("orders").upsert(
      {
        order_number: pi.metadata.order_number ?? pi.id,
        email: email.toLowerCase(),
        status: "processing",
        quantity: Number(pi.metadata.qty) || 1,
        items: decodeItems(pi.metadata.items, Number(pi.metadata.qty) || 1),
        amount_total: pi.amount_received || pi.amount,
        currency: pi.currency,
        payment_intent: pi.id,
        shipping,
        affiliate_code: ref,
        shipping_method: shipMethod,
        shipping_amount: shipAmount,
        // Commission is on the products only, never on the shipping fee.
        affiliate_commission: ref ? Math.round(Math.max(0, paid - shipAmount) * COMMISSION) : null,
      },
      { onConflict: "payment_intent" }
    );
    if (error) {
      console.error("webhook: order insert failed", error);
      return NextResponse.json({ error: "db" }, { status: 500 }); // Stripe will retry
    }
    await sendOrderConfirmation(db, pi.id, email.toLowerCase(), {
      orderNumber: pi.metadata.order_number ?? pi.id,
      name: (shipping as { name?: string } | null)?.name ?? null,
      items: decodeItems(pi.metadata.items, Number(pi.metadata.qty) || 1),
      total: pi.amount_received || pi.amount,
      address: (shipping as { address?: Record<string, string | null> } | null)?.address ?? null,
      createdAt: new Date(pi.created * 1000),
      promo: pi.metadata.promo || null,
      welcome: pi.metadata.welcome === "1",
      currency: pi.currency,
      freeShipping: !!ref,
      shippingAmount: shipAmount,
      shippingMethod: shipMethod,
    });
    if (pi.metadata.promo) {
      const { error: promoError } = await db.rpc("redeem_promo", { p_code: pi.metadata.promo, p_payment_intent: pi.id });
      if (promoError) console.error("webhook: promo redeem failed", promoError);
    }
  }

  // Refunds take the affiliate commission down with them (partial refunds reduce it proportionally).
  if (event.type === "charge.refunded") {
    const ch = await stripe().charges.retrieve((event.data.object as Stripe.Charge).id);
    const piId = typeof ch.payment_intent === "string" ? ch.payment_intent : ch.payment_intent?.id;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
    if (piId && serviceKey) {
      const db = createAdmin(SUPABASE_URL, serviceKey, { auth: { persistSession: false } });
      const { data: row } = await db.from("orders").select("shipping_amount").eq("payment_intent", piId).maybeSingle();
      const ship = row?.shipping_amount ?? 0;
      const { error } = await db
        .from("orders")
        .update({ affiliate_commission: Math.round(Math.max(0, ch.amount - ch.amount_refunded - ship) * COMMISSION) })
        .eq("payment_intent", piId)
        .not("affiliate_code", "is", null);
      if (error) {
        console.error("webhook: commission reversal failed", error);
        return NextResponse.json({ error: "db" }, { status: 500 });
      }
    }
  }

  return NextResponse.json({ received: true });
}
