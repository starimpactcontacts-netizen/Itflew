import { CATALOG } from "./products";
import { cleanItems, itemCount, type CartItems } from "./cart";
import { shipPrice, unitPrice, type Cur } from "./currency";

export const MAX_QTY = 10;
export const WELCOME_DISCOUNT = 0.1;
export const SHIPPING_CENTS = 700; // flat $7 standard shipping per order (USD; other currencies in lib/currency.ts)

// All amounts in minor units (cents, öre…) of `cur`, computed on the server only.
// Discounts never stack: the order gets whichever is bigger, the 10% welcome offer or a promo code.
// Codes apply to the whole order subtotal, so they work on any product in the cart.
export function priceFor(itemsIn: CartItems, welcome: boolean, promoPercent = 0, cur: Cur = "USD", freeShipping = false) {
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
  const shipping = freeShipping ? 0 : Math.round(shipPrice(cur) * 100); // free on affiliate-referred orders
  return { currency: cur, items, lines, qty: itemCount(items), subtotal, discount, discountPercent: pct, discountKind, shipping, total: subtotal - discount + shipping };
}
