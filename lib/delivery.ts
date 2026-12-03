// Standard shipping: most orders arrive in 1–3 business days, 5 at most (fulfilled in 24–48h).
export const DELIVERY_MIN_DAYS = 1;
export const DELIVERY_MAX_DAYS = 5;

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

export function deliveryWindow(now = new Date()) {
  return { from: addBusinessDays(now, DELIVERY_MIN_DAYS), to: addBusinessDays(now, DELIVERY_MAX_DAYS) };
}
