import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

export const HEARD_OPTIONS = [
  ["instagram", "Instagram"],
  ["tiktok", "TikTok"],
  ["google", "Google"],
  ["ai", "AI (ChatGPT, etc.)"],
  ["friend", "A friend"],
  ["article", "An article"],
  ["other", "Other"],
] as const;
export type HeardKey = (typeof HEARD_OPTIONS)[number][0];
export const heardLabel = (k: string | null | undefined) => HEARD_OPTIONS.find(([v]) => v === k)?.[1] ?? null;

function secret() {
  const base = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  if (!base) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createHmac("sha256", base).update("itflew-heard-v1").digest();
}

// Short signature so only the link in the customer's email can answer for their order.
export const heardToken = (order: string) => createHmac("sha256", secret()).update(order).digest("base64url").slice(0, 22);

export function heardTokenOk(order: string, token: string) {
  const want = Buffer.from(heardToken(order));
  const got = Buffer.from(token);
  return want.length === got.length && timingSafeEqual(want, got);
}

export const heardLinks = (order: string, site = "https://itflew.com") => {
  const t = heardToken(order);
  return HEARD_OPTIONS.map(([key, label]) => ({
    label,
    url: `${site}/heard?o=${encodeURIComponent(order)}&s=${key}&t=${t}`,
  }));
};
