import type { Metadata } from "next";
import Link from "next/link";
import PartnerTop from "../PartnerTop";
import CopyButton from "@/components/CopyButton";
import CodeChange from "@/components/partner/CodeChange";
import { requirePartner } from "@/lib/partnerAuth";
import { admin } from "@/lib/supabase/admin";
import { fmtMinor } from "@/lib/currency";
import { CODE_CHANGE_DAYS } from "@/lib/partnerCode";
import { COMMENT_TEMPLATE, PLAYBOOK, RULES, creatorTip, dmTemplate } from "@/lib/affiliatePlaybook";

export const metadata: Metadata = { title: "Partner dashboard", robots: { index: false, follow: false } };

const HOLD_DAYS = 14;
const mix = (by: Record<string, number>) => Object.entries(by).map(([c, v]) => fmtMinor(v, c)).join(" · ") || fmtMinor(0, "USD");
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function Dashboard() {
  const { partner: p } = await requirePartner();
  const { data: rows } = await admin()
    .from("orders")
    .select("order_number,amount_total,currency,affiliate_commission,status,created_at")
    .eq("affiliate_code", p.code)
    .order("created_at", { ascending: false })
    .limit(200);
  const orders = (rows ?? []).filter((o) => o.status !== "cancelled");
  const earned: Record<string, number> = {};
  const ready: Record<string, number> = {};
  for (const o of orders) {
    const c = (o.currency || "usd").toUpperCase();
    const v = o.affiliate_commission || 0;
    earned[c] = (earned[c] || 0) + v;
    if (Date.now() - new Date(o.created_at).getTime() > HOLD_DAYS * 86400000) ready[c] = (ready[c] || 0) + v;
  }
  const nextAt = p.code_changed_at ? new Date(p.code_changed_at).getTime() + CODE_CHANGE_DAYS * 86400000 : 0;
  const nextChange = nextAt > Date.now() ? new Date(nextAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : null;

  return (
    <main className="pt">
      <PartnerTop name={p.name} tab="overview" />
      {p.status !== "active" && <p className="pt-banner">Your partner account is paused. Write to support@itflew.com if you think this is a mistake.</p>}
      {!p.payout && <p className="pt-banner soft">Add your PayPal email so we can pay you. <Link href="/partners/settings">Add it in Settings</Link></p>}

      <section className="pt-sec">
        <div className="pt-code">
          <p className="pt-kicker">Your code</p>
          <p className="pt-t pt-code-big" translate="no">{p.code}</p>
          <CopyButton text={p.code} label="Copy code" />
          <p className="pt-code-sub">Free shipping for them. 20% of the order for you.</p>
        </div>
        <details className="pt-more">
          <summary>Change your code</summary>
          <CodeChange current={p.code} nextChange={nextChange} />
        </details>

        <dl className="pt-stats">
          <div><dt>Orders</dt><dd>{orders.length}</dd></div>
          <div><dt>Earned</dt><dd translate="no">{mix(earned)}</dd></div>
          <div><dt>Ready to pay</dt><dd translate="no">{mix(ready)}</dd></div>
        </dl>
        <p className="pt-hint">Commissions are ready to pay {HOLD_DAYS} days after the order and are paid monthly{p.payout ? ` to ${p.payout}` : ""}. Refunded orders don&apos;t count.</p>
      </section>

      <section className="pt-sec">
        <h2 className="pt-t">How to get sales</h2>
        <ol className="pt-steps">
          {PLAYBOOK.map(([t, b]) => <li key={t}><div><strong>{t}.</strong><p>{b}</p></div></li>)}
        </ol>
      </section>

      <section className="pt-sec">
        <h2 className="pt-t">Copy-ready messages</h2>
        <div className="pt-tpl"><p className="pt-tpl-k">Comment reply</p><p>{COMMENT_TEMPLATE}</p><CopyButton text={COMMENT_TEMPLATE} /></div>
        <div className="pt-tpl"><p className="pt-tpl-k">DM message</p><p>{dmTemplate(p.code)}</p><CopyButton text={dmTemplate(p.code)} /></div>
        <p className="pt-hint">Change the wording so it sounds like you. Replies that look copy-pasted get hidden.</p>
        <p className="pt-body">{creatorTip(p.code)}</p>
      </section>

      <section className="pt-sec">
        <h2 className="pt-t">The rules</h2>
        <ul className="pt-terms">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
        <p className="pt-hint">Full <Link href="/partners#terms">partner terms</Link>.</p>
      </section>

      <section className="pt-sec pt-last">
        <h2 className="pt-t">Your orders</h2>
        {orders.length === 0 ? <p className="pt-body">No orders yet. Your first one will show up here.</p> : (
          <ul className="pt-orders">
            {orders.slice(0, 50).map((o) => (
              <li key={o.order_number}><span>{day(o.created_at)}</span><span translate="no">{fmtMinor(o.amount_total, o.currency)}</span><strong translate="no">+{fmtMinor(o.affiliate_commission || 0, o.currency)}</strong></li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
