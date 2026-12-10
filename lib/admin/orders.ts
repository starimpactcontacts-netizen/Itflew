import "server-only";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe/server";
import { admin } from "@/lib/supabase/admin";
import { decodeItems } from "@/lib/cart";

export type Order = {
  order_number: string;
  payment_intent: string;
  email: string;
  status: string;
  quantity: number;
  items: Record<string, number> | null;
  amount_total: number;
  currency: string;
  carrier: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  shipping: { name?: string; phone?: string; address?: Record<string, string | null> } | null;
  created_at: string;
  shipped_at: string | null;
  heard_from: string | null;
  confirmation_sent_at: string | null;
  review_requested_at: string | null;
  affiliate_code?: string | null;
  affiliate_commission?: number | null;
  shipping_method?: "standard" | "express" | null;
  shipping_amount?: number | null;
};

const PRODUCTS = ["itflew", "fly-thread", "levitation-pod", "invisible-thread"];

// Every paid It Flew! payment in Stripe (the account is shared with other stores, so filter by product).
async function stripePaid(): Promise<Stripe.PaymentIntent[]> {
  const out: Stripe.PaymentIntent[] = [];
  for (const product of PRODUCTS) {
    let page: string | undefined;
    for (let i = 0; i < 10; i++) {
      const res = await stripe().paymentIntents.search({
        query: `status:'succeeded' AND metadata['product']:'${product}'`,
        limit: 100,
        ...(page ? { page } : {}),
      });
      out.push(...res.data);
      if (!res.has_more || !res.next_page) break;
      page = res.next_page;
    }
  }
  return out;
}

export async function loadOrders(): Promise<{ orders: Order[]; stripeOk: boolean; backfilled: number }> {
  const db = admin();
  let stripeOk = true;
  let backfilled = 0;
  let paid: Stripe.PaymentIntent[] = [];
  try {
    paid = await stripePaid();
  } catch (e) {
    console.error("admin: stripe search failed", e);
    stripeOk = false;
  }

  if (paid.length) {
    const { data: known } = await db.from("orders").select("payment_intent").in("payment_intent", paid.map((p) => p.id));
    const have = new Set((known ?? []).map((r) => r.payment_intent));
    const missing = paid.filter((p) => !have.has(p.id));
    for (const pi of missing) {
      let email = pi.receipt_email ?? "";
      let shipping: unknown = pi.shipping ?? null;
      if (!email || !shipping) {
        try {
          const cs = (await stripe().checkout.sessions.list({ payment_intent: pi.id, limit: 1 })).data[0];
          email ||= cs?.customer_details?.email ?? "";
          shipping ??= cs?.collected_information?.shipping_details ?? null;
        } catch {}
      }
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
          created_at: new Date(pi.created * 1000).toISOString(),
        },
        { onConflict: "payment_intent" }
      );
      if (!error) backfilled++;
    }
  }

  const { data } = await db
    .from("orders")
    .select("order_number,payment_intent,email,status,quantity,items,amount_total,currency,carrier,tracking_number,tracking_url,shipping,created_at,shipped_at,heard_from,confirmation_sent_at,review_requested_at,affiliate_code,affiliate_commission,shipping_method,shipping_amount")
    .not("payment_intent", "is", null)
    .order("created_at", { ascending: false })
    .limit(1000);
  return { orders: (data ?? []) as Order[], stripeOk, backfilled };
}

export async function loadSupport() {
  const { data } = await admin().from("support_messages").select("id,email,topic,message,page,status,created_at").order("created_at", { ascending: false }).limit(30);
  return data ?? [];
}

export async function waitlistCount() {
  const { count } = await admin().from("waitlist").select("id", { count: "exact", head: true });
  return count ?? 0;
}
