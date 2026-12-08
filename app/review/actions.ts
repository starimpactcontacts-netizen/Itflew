"use server";

import { randomBytes, randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import { checkToken, orderProducts, reviewLink, type ReviewMedia } from "@/lib/reviews";
import { sendEmail } from "@/lib/email/send";
import { reviewThanksEmail, reviewRequestEmail } from "@/lib/email/review";
import { CATALOG } from "@/lib/products";

const MAX_FILES = 6;
const TYPES: Record<string, { ext: string; kind: "image" | "video"; max: number }> = {
  "image/jpeg": { ext: "jpg", kind: "image", max: 15e6 },
  "image/png": { ext: "png", kind: "image", max: 15e6 },
  "image/webp": { ext: "webp", kind: "image", max: 15e6 },
  "image/heic": { ext: "heic", kind: "image", max: 15e6 },
  "image/heif": { ext: "heif", kind: "image", max: 15e6 },
  "video/mp4": { ext: "mp4", kind: "video", max: 50e6 },
  "video/quicktime": { ext: "mov", kind: "video", max: 50e6 },
  "video/webm": { ext: "webm", kind: "video", max: 50e6 },
};

async function orderFor(o: string, t: string) {
  if (!o || !t) return null;
  const { data } = await admin().from("orders").select("order_number,email,items,status,review_token").eq("order_number", o).maybeSingle();
  if (!data || data.status === "cancelled") return null;
  if (!checkToken(o, t) && !(data.review_token && data.review_token === t)) return null;
  return data;
}

// Signed upload URL so photos and videos go straight to storage (too big for a server request).
export async function startUpload(o: string, t: string, type: string, size: number) {
  const order = await orderFor(o, t);
  const spec = TYPES[type];
  if (!order) return { error: "This review link isn't valid." };
  if (!spec) return { error: "Use a photo (JPG, PNG, HEIC) or a video (MP4, MOV)." };
  if (!(size > 0) || size > spec.max) return { error: spec.kind === "video" ? "Videos can be up to 50 MB." : "Photos can be up to 15 MB." };
  const path = `${o.replace(/[^A-Za-z0-9_-]/g, "")}/${randomUUID()}.${spec.ext}`;
  const { data, error } = await admin().storage.from("review-media").createSignedUploadUrl(path);
  if (error || !data) return { error: "Upload failed. Try again." };
  return { path, token: data.token, kind: spec.kind };
}

export async function submitReview(input: {
  o: string; t: string; product: string; rating: number; body: string; first: string; last: string; media: ReviewMedia[];
}) {
  const order = await orderFor(input.o, input.t);
  if (!order) return { error: "This review link isn't valid." };
  if (!orderProducts(order.items as Record<string, number> | null).includes(input.product) || !CATALOG[input.product]) return { error: "This product isn't in your order." };
  const rating = Math.round(Number(input.rating));
  if (!(rating >= 1 && rating <= 5)) return { error: "Pick a star rating." };
  const first = String(input.first ?? "").trim().slice(0, 60);
  if (!first) return { error: "Add your first name." };
  const last = String(input.last ?? "").trim().slice(0, 60) || null;
  const body = String(input.body ?? "").trim().slice(0, 4000) || null;
  const prefix = `${input.o.replace(/[^A-Za-z0-9_-]/g, "")}/`;
  const media = (Array.isArray(input.media) ? input.media : [])
    .filter((m) => typeof m?.path === "string" && m.path.startsWith(prefix) && !m.path.includes("..") && (m.type === "image" || m.type === "video"))
    .slice(0, MAX_FILES)
    .map((m) => ({ path: m.path, type: m.type }));

  const db = admin();
  let code: string | null = null;
  if (media.length) code = `THANKS-${randomBytes(4).toString("hex").toUpperCase()}`;

  const { error } = await db.from("reviews").insert({
    product: input.product, order_number: order.order_number, email: order.email, first_name: first, last_name: last, rating, body, media, reward_code: code,
  });
  if (error) {
    if (error.code === "23505") return { error: "You've already reviewed this product. Thank you!" };
    console.error("review insert failed", error);
    return { error: "Something went wrong. Try again." };
  }

  if (code) {
    const { error: pe } = await db.from("promo_codes").insert({
      code, percent: 10, max_uses: 1, uses: 0, expires_at: new Date(Date.now() + 365 * 864e5).toISOString(), note: `review reward ${order.order_number}`,
    });
    if (pe) { console.error("review promo failed", pe); code = null; }
    else {
      try { await sendEmail(order.email, reviewThanksEmail({ first, code }), `review-thanks-${order.order_number}-${input.product}`); }
      catch (e) { console.error("review thanks email failed", e); }
    }
  }

  revalidatePath(`/products/${input.product}`);
  revalidatePath("/");
  return { ok: true, code };
}

// "Write a review" from a product page: buyer gives order number + email, we email their personal review link.
// Same answer whether or not it matches, so nobody can probe for orders.
export async function emailReviewLink(orderNumber: string, email: string): Promise<{ ok: true } | { ok: false; error: string }> {
  const o = String(orderNumber ?? "").trim().toUpperCase().replace(/^#/, "").slice(0, 20);
  const e = String(email ?? "").trim().toLowerCase().slice(0, 200);
  if (!o || !/^\S+@\S+\.\S+$/.test(e)) return { ok: false, error: "Enter your order number and the email you ordered with." };
  try {
    const { data: order } = await admin().from("orders").select("order_number,email,items,shipping,status").eq("order_number", o).maybeSingle();
    if (order && order.status !== "cancelled" && String(order.email ?? "").trim().toLowerCase() === e) {
      const first = String((order.shipping as { name?: string } | null)?.name ?? "").trim().split(/\s+/)[0] || "there";
      const slugs = orderProducts(order.items as Record<string, number> | null);
      const product = slugs.length === 1 ? CATALOG[slugs[0]].name : "order";
      const hour = new Date().toISOString().slice(0, 13);
      await sendEmail(order.email, reviewRequestEmail({ first, product, link: reviewLink(order.order_number) }), `review-link-${order.order_number}-${hour}`);
    }
  } catch (err) {
    console.error("emailReviewLink failed", err);
  }
  return { ok: true };
}
