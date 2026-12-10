import "server-only";
import { admin } from "@/lib/supabase/admin";
import { asCur, type Cur } from "@/lib/currency";

export const HOLD_DAYS = 14;
// Smallest payout per currency (major units), so PayPal fees never eat a tiny transfer.
export const MIN_PAYOUT: Record<Cur, number> = { USD: 20, EUR: 20, GBP: 16, SEK: 199, NOK: 199, DKK: 129, CHF: 18, CAD: 27, AUD: 30, NZD: 33, PLN: 79 };

type Money = Record<string, number>; // currency -> minor units
const add = (m: Money, c: string, v: number) => { m[c] = (m[c] || 0) + v; };

export type Payout = { id: string; amounts: Money; status: "requested" | "paid"; created_at: string; paid_at: string | null };

export async function partnerEarnings(code: string, userId: string) {
  const db = admin();
  const [{ data: rows }, { data: pays }] = await Promise.all([
    db.from("orders").select("order_number,amount_total,currency,affiliate_commission,status,created_at").eq("affiliate_code", code).order("created_at", { ascending: false }).limit(1000),
    db.from("partner_payouts").select("id,amounts,status,created_at,paid_at").eq("user_id", userId).order("created_at", { ascending: false }),
  ]);
  const orders = (rows ?? []).filter((o) => o.status !== "cancelled");
  const earned: Money = {}, ready: Money = {}, pending: Money = {}, withdrawn: Money = {}, owed: Money = {}, payable: Money = {};
  const months = new Map<string, { money: Money; count: number }>();
  for (const o of orders) {
    const c = asCur(o.currency);
    const v = o.affiliate_commission || 0;
    add(earned, c, v);
    add(Date.now() - new Date(o.created_at).getTime() > HOLD_DAYS * 86400000 ? ready : pending, c, v);
    const k = o.created_at.slice(0, 7);
    const m = months.get(k) ?? { money: {}, count: 0 };
    add(m.money, c, v);
    m.count++;
    months.set(k, m);
  }
  const payouts = (pays ?? []) as Payout[];
  for (const p of payouts) for (const [c, v] of Object.entries(p.amounts)) add(withdrawn, c, v);
  for (const [c, v] of Object.entries(ready)) {
    const left = v - (withdrawn[c] || 0);
    if (left > 0) owed[c] = left;
    if (left >= MIN_PAYOUT[asCur(c)] * 100) payable[c] = left;
  }
  return {
    orders,
    months: [...months.entries()].map(([month, v]) => ({ month, ...v })),
    earned, pending, ready, withdrawn, owed, payable, payouts,
    openRequest: payouts.find((p) => p.status === "requested") ?? null,
  };
}
