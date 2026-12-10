import { CATALOG } from "./products";
import { cleanItems, itemCount, type CartItems } from "./cart";
import { expressPrice, shipPrice, unitPrice, type Cur } from "./currency";

export const MAX_QTY = 10;
export const WELCOME_DISCOUNT = 0.1;
export const SHIPPING_CENTS = 700; // flat $7 standard shipping per order (USD; other currencies in lib/currency.ts)

// All amounts in minor units (cents, öre…) of `cur`, computed on the server only.
// Discounts never stack: the order gets whichever is bigger, the 10% welcome offer or a promo code.
// Codes apply to the whole order subtotal, so they work on any product in the cart.
export type ShipMethod = "standard" | "express";
export const asShip = (v: unknown): ShipMethod => (v === "express" ? "express" : "standard");

// Standard: flat fee, free with a partner code. Express: flat fee, and a partner code takes the standard fee off it.
export function shippingCost(cur: Cur, method: ShipMethod, partner = false) {
  const std = Math.round(shipPrice(cur) * 100);
  if (method === "express") return Math.round(expressPrice(cur) * 100) - (partner ? std : 0);
  return partner ? 0 : std;
}

export function priceFor(itemsIn: CartItems, welcome: boolean, promoPercent = 0, cur: Cur = "USD", freeShipping = false, method: ShipMethod = "standard") {
  let items = cleanItems(itemsIn);
  if (!Object.keys(items).length) {
    if (CATALOG["fly-thread"].soldOut) throw new Error("SOLD_OUT");
    items = { "fly-thread": 1 };
  }
  const lines = Object.entries(items).map(([slug, qty]) => ({ slug, qty, amount: Math.round(unitPrice(slug, cur) * 100) * qty }));
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const welcomePct = welcome ? WELCOME_DISCOUNT * 100 : 0;
  const pct = Math.max(welcomePct, promoPercent);
  const discount = Math.round((subtotal * pct) / 100);
  const discountKind: "promo" | "welcome" | null = pct === 0 ? null : promoPercent >= welcomePct && promoPercent > 0 ? "promo" : "welcome";
  const shipping = shippingCost(cur, method, freeShipping);
  const shipOptions = { standard: shippingCost(cur, "standard", freeShipping), express: shippingCost(cur, "express", freeShipping) };
  return { currency: cur, items, lines, qty: itemCount(items), subtotal, discount, discountPercent: pct, discountKind, shipping, shippingMethod: method, shipOptions, shipFees: { standard: shippingCost(cur, "standard"), express: shippingCost(cur, "express") }, total: subtotal - discount + shipping };
}
