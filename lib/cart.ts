import { CATALOG } from "./products";

// slug -> quantity
export type CartItems = Record<string, number>;

export const MAX_LINE_QTY = 10;

export function cleanItems(raw: unknown): CartItems {
  const out: CartItems = {};
  if (!raw || typeof raw !== "object") return out;
  for (const [slug, v] of Object.entries(raw as Record<string, unknown>)) {
    if (!CATALOG[slug] || CATALOG[slug].soldOut) continue;
    const n = Math.max(0, Math.min(MAX_LINE_QTY, Math.floor(Number(v) || 0)));
    if (n > 0) out[slug] = n;
  }
  return out;
}

export const itemCount = (items: CartItems) => Object.values(items).reduce((s, n) => s + n, 0);

// compact form for Stripe metadata: "fly-thread:1,fly-ring:2"
export const encodeItems = (items: CartItems) =>
  Object.entries(items)
    .filter(([, n]) => n > 0)
    .map(([s, n]) => `${s}:${n}`)
    .join(",");

export function decodeItems(s: string | undefined | null, fallbackQty?: number): CartItems {
  const out: CartItems = {};
  for (const part of (s ?? "").split(",")) {
    const [slug, n] = part.split(":");
    if (slug && CATALOG[slug] && Number(n) > 0) out[slug] = Math.floor(Number(n));
  }
  if (!Object.keys(out).length && fallbackQty) out["fly-thread"] = fallbackQty; // orders from before multi-product
  return out;
}

export const itemsLabel = (items: CartItems) =>
  Object.entries(items)
    .map(([s, n]) => `${CATALOG[s]?.name ?? s} × ${n}`)
    .join(", ");
