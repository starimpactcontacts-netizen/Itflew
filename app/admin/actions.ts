"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import { endSession, requireAdmin, startSession } from "@/lib/admin/session";
import { confirmationFor, sendEmail } from "@/lib/email/send";
import { reviewRequestEmail } from "@/lib/email/review";
import { orderProducts, reviewLink } from "@/lib/reviews";
import { CATALOG } from "@/lib/products";

export type LoginState = { error: string } | null;

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password || email.length > 254 || password.length > 200) return { error: "Enter your email and password." };
  let ok = false;
  try {
    const { data, error } = await admin().rpc("verify_admin", { p_email: email, p_password: password });
    if (error) throw error;
    ok = data === true;
  } catch {
    return { error: "Couldn't sign in right now. Try again in a minute." };
  }
  if (!ok) return { error: "Wrong email or password. After 8 wrong tries, sign-in pauses for 15 minutes." };
  await startSession(email);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

const TRACK_URLS: Record<string, (n: string) => string> = {
  USPS: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${n}`,
  UPS: (n) => `https://www.ups.com/track?tracknum=${n}`,
  FedEx: (n) => `https://www.fedex.com/fedextrack/?trknbr=${n}`,
  DHL: (n) => `https://www.dhl.com/global-en/home/tracking/tracking-express.html?tracking-id=${n}`,
  PostNord: (n) => `https://tracking.postnord.com/se/?id=${n}`,
  YunExpress: (n) => `https://www.yuntrack.com/parcelTracking?id=${n}`,
};

export async function updateOrder(form: FormData) {
  await requireAdmin();
  const pi = String(form.get("payment_intent") ?? "");
  const status = String(form.get("status") ?? "processing");
  if (!pi || !["processing", "shipped", "out_for_delivery", "delivered", "cancelled"].includes(status)) return;
  const carrier = String(form.get("carrier") ?? "").trim().slice(0, 40) || null;
  const number = String(form.get("tracking_number") ?? "").trim().replace(/\s+/g, "").slice(0, 80) || null;
  let url = String(form.get("tracking_url") ?? "").trim().slice(0, 500) || null;
  if (url && !/^https:\/\//.test(url)) url = null;
  if (!url && number) url = (carrier && TRACK_URLS[carrier]?.(encodeURIComponent(number))) || `https://t.17track.net/en#nums=${encodeURIComponent(number)}`;
  const patch: Record<string, unknown> = { status, carrier, tracking_number: number, tracking_url: url, updated_at: new Date().toISOString() };
  const name = String(form.get("name") ?? "").trim().slice(0, 80);
  if (name) {
    const { data: cur } = await admin().from("orders").select("shipping").eq("payment_intent", pi).maybeSingle();
    patch.shipping = { ...((cur?.shipping as Record<string, unknown> | null) ?? {}), name };
  }
  if (status === "shipped") patch.shipped_at = new Date().toISOString();
  await admin().from("orders").update(patch).eq("payment_intent", pi);
  // Delivered: invite the buyer to review (once per order).
  if (status === "delivered") await requestReview(pi, false).catch((e) => console.error("review request failed", e));
  revalidatePath("/admin");
}

async function requestReview(pi: string, again: boolean) {
  const db = admin();
  const { data: o } = await db.from("orders").select("order_number,email,items,shipping,review_requested_at,status").eq("payment_intent", pi).maybeSingle();
  if (!o?.email || o.status === "cancelled" || (o.review_requested_at && !again)) return;
  const first = String((o.shipping as { name?: string } | null)?.name ?? "").trim().split(/\s+/)[0] || "there";
  const slugs = orderProducts(o.items as Record<string, number> | null);
  const product = slugs.length === 1 ? CATALOG[slugs[0]].name : "order";
  await sendEmail(o.email, reviewRequestEmail({ first, product, link: reviewLink(o.order_number) }), again ? `review-request-${pi}-${Date.now()}` : `review-request-${pi}`);
  await db.from("orders").update({ review_requested_at: new Date().toISOString() }).eq("payment_intent", pi);
}

// Manually ask one buyer for a review (or resend the invite).
export async function sendReviewRequest(form: FormData) {
  await requireAdmin();
  const pi = String(form.get("payment_intent") ?? "");
  if (pi) await requestReview(pi, true);
  revalidatePath("/admin");
}

// Manually send the order confirmation for one order (for orders placed before auto-send, or a resend).
export async function sendConfirmation(form: FormData) {
  await requireAdmin();
  const pi = String(form.get("payment_intent") ?? "");
  const nameOverride = String(form.get("name") ?? "").trim().slice(0, 80);
  if (!pi) return;
  const db = admin();
  const { data: o } = await db
    .from("orders")
    .select("order_number,email,shipping,quantity,items,amount_total,currency,created_at,payment_intent,affiliate_code,shipping_method,shipping_amount")
    .eq("payment_intent", pi)
    .maybeSingle();
  if (!o?.email) return;
  const ship = (o.shipping ?? {}) as { name?: string; address?: Record<string, string | null> };
  const email = confirmationFor({
    orderNumber: o.order_number,
    name: nameOverride || ship.name || null,
    items: (o.items as Record<string, number> | null) ?? { "fly-thread": o.quantity || 1 },
    total: o.amount_total,
    currency: o.currency,
    address: ship.address ?? null,
    createdAt: new Date(o.created_at),
    freeShipping: !!o.affiliate_code,
    shippingAmount: o.shipping_amount,
    shippingMethod: o.shipping_method,
  });
  await sendEmail(o.email, email, `order-confirmation-manual-${pi}-${Date.now()}`);
  await db.from("orders").update({ confirmation_sent_at: new Date().toISOString() }).eq("payment_intent", pi);
  revalidatePath("/admin");
}

// Partner payout sent by PayPal: mark the request paid.
export async function markPayoutPaid(form: FormData) {
  await requireAdmin();
  const id = String(form.get("id") ?? "");
  if (!/^[0-9a-f-]{36}$/.test(id)) return;
  await admin().from("partner_payouts").update({ status: "paid", paid_at: new Date().toISOString() }).eq("id", id).eq("status", "requested");
  revalidatePath("/admin");
}
