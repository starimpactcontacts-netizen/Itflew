import { CATALOG } from "./products";
import { cleanItems, itemCount, type CartItems } from "./cart";

export const MAX_QTY = 10;
export const WELCOME_DISCOUNT = 0.1;
export const SHIPPING_CENTS = 700; // flat $7 standard shipping per order

// All amounts in cents, computed on the server only.
// Discounts never stack: the order gets whichever is bigger, the 10% welcome offer or a promo code.
// Codes apply to the whole order subtotal, so they work on any product in the cart.
export function priceFor(itemsIn: CartItems, welcome: boolean, promoPercent = 0) {
  let items = cleanItems(itemsIn);
  if (!Object.keys(items).length) {
    if (CATALOG["fly-thread"].soldOut) throw new Error("SOLD_OUT");
    items = { "fly-thread": 1 };
  }
  const lines = Object.entries(items).map(([slug, qty]) => ({ slug, qty, amount: Math.round(CATALOG[slug].price * 100) * qty }));
  const subtotal = lines.reduce((s, l) => s + l.amount, 0);
  const welcomePct = welcome ? WELCOME_DISCOUNT * 100 : 0;
  const pct = Math.max(welcomePct, promoPercent);
  const discount = Math.round((subtotal * pct) / 100);
  const discountKind: "promo" | "welcome" | null = pct === 0 ? null : promoPercent >= welcomePct && promoPercent > 0 ? "promo" : "welcome";
  const shipping = SHIPPING_CENTS;
  return { items, lines, qty: itemCount(items), subtotal, discount, discountPercent: pct, discountKind, shipping, total: subtotal - discount + shipping };
}
