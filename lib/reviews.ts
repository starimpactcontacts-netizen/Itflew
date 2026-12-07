import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { admin } from "@/lib/supabase/admin";
import { CATALOG } from "@/lib/products";

export const SITE = "https://itflew.com";

export type ReviewMedia = { path: string; type: "image" | "video" };
export type Review = {
  id: string;
  product: string;
  name: string; // "Alex K."
  rating: number;
  body: string | null;
  media: (ReviewMedia & { url: string })[];
  created_at: string;
};
export type RatingSummary = { count: number; avg: number };

function secret() {
  const s = process.env.REVIEW_SECRET ?? process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  if (!s) throw new Error("No review signing secret");
  return s;
}

// Signed per-order link, so only the buyer from that order can leave a review.
export function reviewToken(orderNumber: string) {
  return createHmac("sha256", secret()).update(`review:${orderNumber}`).digest("base64url").slice(0, 32);
}
export function checkToken(orderNumber: string, token: string) {
  let a: Buffer;
  try { a = Buffer.from(reviewToken(orderNumber)); } catch { return false; }
  const b = Buffer.from(String(token));
  return a.length === b.length && timingSafeEqual(a, b);
}
export const reviewLink = (orderNumber: string) => `${SITE}/review?o=${encodeURIComponent(orderNumber)}&t=${reviewToken(orderNumber)}`;

// Products in an order that we can review. Older orders used other ids for the original Fly Thread.
export function orderProducts(items: Record<string, number> | null): string[] {
  const out = new Set<string>();
  for (const slug of Object.keys(items ?? {})) out.add(CATALOG[slug] ? slug : "fly-thread");
  if (!out.size) out.add("fly-thread");
  return [...out];
}

export function mediaUrl(path: string) {
  if (path.startsWith("/")) return path; // stored with the site, not in the bucket
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "https://cygkzsmrchvoeceukfkf.supabase.co";
  return `${base}/storage/v1/object/public/review-media/${path.split("/").map(encodeURIComponent).join("/")}`;
}

const displayName = (first: string, last: string | null) => `${first.trim()}${last?.trim() ? ` ${last.trim()[0].toUpperCase()}.` : ""}`;

export async function getReviews(product: string): Promise<{ reviews: Review[]; summary: RatingSummary }> {
  try {
    const { data, error } = await admin()
      .from("reviews")
      .select("id,product,first_name,last_name,rating,body,media,created_at")
      .eq("product", product)
      .eq("status", "published")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error || !data) return { reviews: [], summary: { count: 0, avg: 0 } };
    const reviews = data.map((r) => ({
      id: r.id,
      product: r.product,
      name: displayName(r.first_name, r.last_name),
      rating: r.rating,
      body: r.body,
      media: ((r.media as ReviewMedia[]) ?? []).map((m) => ({ ...m, url: mediaUrl(m.path) })),
      created_at: r.created_at,
    }));
    const avg = reviews.length ? reviews.reduce((s, r) => s + r.rating, 0) / reviews.length : 0;
    return { reviews, summary: { count: reviews.length, avg: Math.round(avg * 10) / 10 } };
  } catch {
    return { reviews: [], summary: { count: 0, avg: 0 } };
  }
}

export async function getSummaries(): Promise<Record<string, RatingSummary>> {
  const out: Record<string, RatingSummary> = {};
  try {
    const { data } = await admin().from("reviews").select("product,rating").eq("status", "published").limit(5000);
    for (const r of data ?? []) {
      const s = (out[r.product] ??= { count: 0, avg: 0 });
      s.avg = (s.avg * s.count + r.rating) / (s.count + 1);
      s.count++;
    }
    for (const s of Object.values(out)) s.avg = Math.round(s.avg * 10) / 10;
  } catch {}
  return out;
}

// Schema.org fields for the Product JSON-LD. Only added when there are real reviews.
export function ratingJsonLd(reviews: Review[], summary: RatingSummary) {
  if (!summary.count) return {};
  return {
    aggregateRating: { "@type": "AggregateRating", ratingValue: summary.avg.toFixed(1), reviewCount: summary.count, bestRating: "5", worstRating: "1" },
    review: reviews.slice(0, 10).map((r) => ({
      "@type": "Review",
      author: { "@type": "Person", name: r.name },
      datePublished: r.created_at.slice(0, 10),
      reviewRating: { "@type": "Rating", ratingValue: String(r.rating), bestRating: "5", worstRating: "1" },
      ...(r.body ? { reviewBody: r.body } : {}),
    })),
  };
}
