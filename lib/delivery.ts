// Standard shipping: ships in 1–3 business days, arrives in 7–15 business days from order.
export const DELIVERY_MIN_DAYS = 7;
export const DELIVERY_MAX_DAYS = 15;
// Express: arrives in 3–5 business days from order.
export const EXPRESS_MIN_DAYS = 3;
export const EXPRESS_MAX_DAYS = 5;

export function addBusinessDays(from: Date, n: number) {
  const d = new Date(from);
  while (n > 0) {
    d.setDate(d.getDate() + 1);
    const w = d.getDay();
    if (w !== 0 && w !== 6) n--;
  }
  return d;
}

export const fmtDay = (d: Date) => d.toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric" });

export function deliveryWindow(now = new Date(), express = false) {
  return express
    ? { from: addBusinessDays(now, EXPRESS_MIN_DAYS), to: addBusinessDays(now, EXPRESS_MAX_DAYS) }
    : { from: addBusinessDays(now, DELIVERY_MIN_DAYS), to: addBusinessDays(now, DELIVERY_MAX_DAYS) };
}
