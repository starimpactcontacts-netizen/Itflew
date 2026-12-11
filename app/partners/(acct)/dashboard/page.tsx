import type { Metadata } from "next";
import Link from "next/link";
import CopyButton from "@/components/CopyButton";
import PayoutButton from "@/components/partner/PayoutButton";
import { requirePartner } from "@/lib/partnerAuth";
import { admin } from "@/lib/supabase/admin";
import { refLinkShort } from "@/lib/affiliate";
import { HOLD_DAYS, MIN_PAYOUT, partnerEarnings } from "@/lib/partnerEarnings";
import { asCur, fmt, fmtMinor } from "@/lib/currency";

export const metadata: Metadata = { title: "Partner earnings", robots: { index: false, follow: false } };

const mix = (m: Record<string, number>) => Object.entries(m).filter(([, v]) => v).map(([c, v]) => fmtMinor(v, c)).join(" · ") || fmtMinor(0, "USD");
const monthName = (k: string) => new Date(`${k}-15T12:00:00Z`).toLocaleDateString("en-GB", { month: "long", year: "numeric" });
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function Earnings() {
  const { partner: p, user } = await requirePartner();
  const [e, opens] = await Promise.all([
    partnerEarnings(p.code, user.id),
    admin().from("partner_link_opens").select("id", { count: "exact", head: true }).eq("code", p.code).gte("created_at", new Date(Date.now() - 30 * 864e5).toISOString()).then((r) => r.count ?? 0, () => 0),
  ]);
  const canPay = !!p.payout && !e.openRequest && Object.keys(e.payable).length > 0 && p.status === "active";
  const mainCur = asCur(Object.keys(e.earned)[0] ?? "USD");

  let note: React.ReactNode;
  if (p.status !== "active") note = <>Your partner account is paused. Write to support@itflew.com if you think this is a mistake.</>;
  else if (!p.payout) note = <>Add your PayPal email so we can pay you. <Link href="/partners/settings">Add PayPal email</Link></>;
  else if (e.openRequest) note = <>A payout of {mix(e.openRequest.amounts)} is on its way to {p.payout}. It usually arrives within 7 days.</>;
  else if (!canPay) note = <>Your balance is lower than the minimum payout for PayPal. This keeps transfer fees from eating your earnings. <Link href="/partners/settings">Change PayPal email?</Link></>;
  else note = <>Your balance is ready. We pay by PayPal to {p.payout}.</>;

  return (
    <>

      <section className="pt-sec">
        <div className="pe-head">
          <h2 className="pt-t">Earnings</h2>
          <PayoutButton disabled={!canPay} />
        </div>
        <div className="pe-note">
          <strong>Minimum payout is {fmt(MIN_PAYOUT[mainCur], mainCur)}</strong>
          <p>{note}</p>
        </div>
      </section>

      <section className="pt-sec">
        <div className="pe-codebar">
          <span>Your code</span>
          <strong className="pt-t" translate="no">{p.code}</strong>
          <CopyButton text={p.code} />
        </div>
        <p className="pe-opens"><strong>{opens}</strong> {opens === 1 ? "person" : "people"} opened <span translate="no">{refLinkShort(p.code)}</span> in the last 30 days.</p>
      </section>

      <section className="pt-sec">
        <h3 className="pe-h3">Total earnings</h3>
        <p className="pe-small">Commission is 20% of every order made with your code. New orders are held for {HOLD_DAYS} days in case of returns, then they&apos;re ready to withdraw.</p>
        <div className="pe-table">
          <div className="pe-row pe-row-head"><span>By month</span><span>Total earnings <strong translate="no">{mix(e.earned)}</strong></span></div>
          {e.months.length === 0 && <div className="pe-row pe-empty">No orders yet. Your first commission will show up here.</div>}
          {e.months.map((m) => (
            <div className="pe-row" key={m.month}><span>{monthName(m.month)} <em>{m.count} {m.count === 1 ? "order" : "orders"}</em></span><span translate="no">{mix(m.money)}</span></div>
          ))}
        </div>
      </section>

      <section className="pt-sec">
        <div className="pe-sum">
          <div className="pe-line"><span>On hold ({HOLD_DAYS}-day return window)</span><span translate="no">{mix(e.pending)}</span></div>
          <div className="pe-line"><span>Withdrawals</span><span translate="no">{mix(e.withdrawn)}</span></div>
          <div className="pe-owe"><div><strong className="pt-t">We owe you</strong><span>Ready earnings minus withdrawals</span></div><b translate="no">{mix(e.owed)}</b></div>
        </div>
      </section>

      {e.payouts.length > 0 && (
        <section className="pt-sec">
          <h3 className="pe-h3">Withdrawals</h3>
          <ul className="pt-orders">
            {e.payouts.map((x) => <li key={x.id}><span>{day(x.created_at)}</span><span translate="no">{mix(x.amounts)}</span><strong>{x.status === "paid" ? "Paid" : "On its way"}</strong></li>)}
          </ul>
        </section>
      )}

      <section className="pt-sec pt-last">
        <h3 className="pe-h3">Orders</h3>
        {e.orders.length === 0 ? <p className="pt-body">No orders yet. Head to your <Link href="/partners/toolkit">Toolkit</Link> for the method and copy-ready messages.</p> : (
          <ul className="pt-orders">
            {e.orders.slice(0, 50).map((o) => (
              <li key={o.order_number}><span>{day(o.created_at)}</span><span translate="no">{fmtMinor(o.amount_total, o.currency)}</span><strong translate="no">+{fmtMinor(o.affiliate_commission || 0, o.currency)}</strong></li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
