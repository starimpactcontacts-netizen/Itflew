import { ITR } from "./products";

export const MAX_QTY = 10;
export const WELCOME_DISCOUNT = 0.1;
export const SHIPPING_CENTS = 700; // flat $7 standard shipping per order

// All amounts in cents, computed on the server only.
// Discounts never stack: the order gets whichever is bigger, the 10% welcome offer or a promo code.
// Codes apply to the whole order subtotal, so they work on any product in the cart.
export function priceFor(qty: number, welcome: boolean, promoPercent = 0) {
  const q = Math.max(1, Math.min(MAX_QTY, Math.floor(qty) || 1));
  const subtotal = Math.round(ITR.price * 100) * q;
  const welcomePct = welcome ? WELCOME_DISCOUNT * 100 : 0;
  const pct = Math.max(welcomePct, promoPercent);
  const discount = Math.round((subtotal * pct) / 100);
  const discountKind: "promo" | "welcome" | null = pct === 0 ? null : promoPercent >= welcomePct && promoPercent > 0 ? "promo" : "welcome";
  const shipping = SHIPPING_CENTS;
  return { qty: q, subtotal, discount, discountPercent: pct, discountKind, shipping, total: subtotal - discount + shipping };
}
