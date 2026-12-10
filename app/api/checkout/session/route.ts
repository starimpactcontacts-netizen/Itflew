import { NextResponse } from "next/server";
import { stripe } from "@/lib/stripe/server";
import { priceFor } from "@/lib/pricing";
import { encodeItems, itemsLabel, type CartItems } from "@/lib/cart";
import { CATALOG } from "@/lib/products";
import { asCur, unitPrice } from "@/lib/currency";

const SITE = "https://itflew.com";
import { SHIP_COUNTRIES } from "@/lib/countries";
import { referralFor } from "@/lib/affiliateServer";

// Stripe-hosted checkout (used until a publishable key is configured).
export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { items?: CartItems; qty?: number; currency?: string };
    const cur = asCur(body.currency);
    const ref = await referralFor(req);
    const p = priceFor(body.items ?? { "fly-thread": Number(body.qty) || 1 }, false, 0, cur, !!ref);
    const orderNumber = "IF" + Math.floor(100000 + Math.random() * 900000);
    const meta = { product: "itflew", qty: String(p.qty), items: encodeItems(p.items), order_number: orderNumber, ref: ref ?? "" };
    const session = await stripe().checkout.sessions.create({
      mode: "payment",
      excluded_payment_method_types: ["paypal", "amazon_pay"],
      line_items: p.lines.map((l) => ({
        quantity: l.qty,
        price_data: {
          currency: cur.toLowerCase(),
          unit_amount: Math.round(unitPrice(l.slug, cur) * 100),
          product_data: { name: CATALOG[l.slug].name, description: CATALOG[l.slug].bagNote(1), images: [`${SITE}${CATALOG[l.slug].image}`] },
        },
      })),
      shipping_address_collection: { allowed_countries: [...SHIP_COUNTRIES] },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: ref ? "Free standard shipping" : "Standard shipping",
            fixed_amount: { amount: p.shipOptions.standard, currency: cur.toLowerCase() },
            delivery_estimate: { minimum: { unit: "business_day", value: 7 }, maximum: { unit: "business_day", value: 15 } },
            metadata: { ship: "standard" },
          },
        },
        {
          shipping_rate_data: {
            type: "fixed_amount",
            display_name: "Express shipping",
            fixed_amount: { amount: p.shipOptions.express, currency: cur.toLowerCase() },
            delivery_estimate: { minimum: { unit: "business_day", value: 3 }, maximum: { unit: "business_day", value: 5 } },
            metadata: { ship: "express" },
          },
        },
      ],
      allow_promotion_codes: true,
      metadata: meta,
      payment_intent_data: { metadata: meta, description: itemsLabel(p.items), statement_descriptor_suffix: "ITFLEW" },
      branding_settings: {
        display_name: "IT FLEW!",
        background_color: "#ffffff",
        button_color: "#33353a",
        border_style: "rounded",
        logo: { type: "url", url: `${SITE}/wordmark-black.png` },
        icon: { type: "url", url: `${SITE}/wordmark-black.png` },
      },
      success_url: `${SITE}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${SITE}/products/fly-thread`,
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    if (e instanceof Error && e.message === "SOLD_OUT") return NextResponse.json({ error: "Sorry, that's sold out right now. We're restocking soon." }, { status: 409 });
    console.error("checkout session", e);
    return NextResponse.json({ error: "Checkout is unavailable right now." }, { status: 500 });
  }
}
