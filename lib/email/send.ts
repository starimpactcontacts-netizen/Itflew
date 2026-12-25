import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { heardLinks } from "./heard";
import { orderConfirmationEmail, type ConfirmationInput } from "./orderConfirmation";
import { deliveryWindow, fmtDay } from "@/lib/delivery";
import { CATALOG } from "@/lib/products";
import { asCur, unitPrice } from "@/lib/currency";
import { shippingCost } from "@/lib/pricing";
import type { CartItems } from "@/lib/cart";

// Flip to true once the owner approves the preview: paid orders then get the confirmation instantly.
export const AUTO_ORDER_CONFIRMATION = true;

const FROM = "It Flew! <orders@itflew.com>";
const REPLY_TO = "support@itflew.com";

export async function sendEmail(to: string, email: { subject: string; html: string; text: string }, idempotencyKey?: string, sender: { from: string; replyTo: string; key?: string } = { from: FROM, replyTo: REPLY_TO }) {
  const key = sender.key ?? process.env.RESEND_API_KEY?.trim();
  if (!key) throw new Error("RESEND_API_KEY is not set");
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${key}`,
      "Content-Type": "application/json",
      ...(idempotencyKey ? { "Idempotency-Key": idempotencyKey } : {}),
    },
    body: JSON.stringify({ from: sender.from, to: [to], reply_to: sender.replyTo, subject: email.subject, html: email.html, text: email.text }),
  });
  if (!res.ok) throw new Error(`Resend ${res.status}: ${(await res.text()).slice(0, 300)}`);
  return (await res.json()) as { id: string };
}

type OrderForEmail = {
  orderNumber: string;
  name?: string | null;
  items: CartItems;
  total: number;
  address?: ConfirmationInput["address"];
  createdAt: Date;
  promo?: string | null;
  welcome?: boolean;
  currency?: string | null;
  freeShipping?: boolean;
  shippingAmount?: number | null;
  shippingMethod?: string | null;
};

export function confirmationFor(o: OrderForEmail, subjectPrefix = "") {
  const cur = asCur(o.currency);
  const lines = Object.entries(o.items)
    .filter(([slug]) => CATALOG[slug])
    .map(([slug, qty]) => ({ name: CATALOG[slug].name, qty, note: CATALOG[slug].bagNote(qty).split(" · ").pop() ?? "", amount: Math.round(unitPrice(slug, cur) * 100) * qty }));
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const express = o.shippingMethod === "express";
  const shipping = o.shippingAmount ?? shippingCost(cur, express ? "express" : "standard", !!o.freeShipping);
  const win = deliveryWindow(o.createdAt, express);
  const discount = Math.max(0, subtotal + shipping - o.total);
  const email = orderConfirmationEmail({
    orderNumber: o.orderNumber,
    name: o.name,
    lines,
    subtotal,
    discount,
    discountLabel: o.promo ? `Code ${o.promo}` : o.welcome ? "Welcome offer (10%)" : "Discount",
    shipping,
    express,
    total: o.total,
    currency: cur,
    address: o.address,
    deliveryFrom: fmtDay(win.from),
    deliveryTo: fmtDay(win.to),
    heardLinks: heardLinks(o.orderNumber),
  });
  return subjectPrefix ? { ...email, subject: `${subjectPrefix}${email.subject}` } : email;
}

// Sends the confirmation once per order: the row is claimed first, so webhook retries never double-send.
export async function sendOrderConfirmation(db: SupabaseClient, paymentIntent: string, to: string, order: OrderForEmail) {
  if (!AUTO_ORDER_CONFIRMATION || !to) return;
  const { data: claimed } = await db
    .from("orders")
    .update({ confirmation_sent_at: new Date().toISOString() })
    .eq("payment_intent", paymentIntent)
    .is("confirmation_sent_at", null)
    .select("id");
  if (!claimed?.length) return;
  try {
    await sendEmail(to, confirmationFor(order), `order-confirmation-${paymentIntent}`);
  } catch (e) {
    console.error("order confirmation email failed", e);
    await db.from("orders").update({ confirmation_sent_at: null }).eq("payment_intent", paymentIntent);
  }
}
