import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import CopyButton from "@/components/CopyButton";
import PartnerCodeChange from "@/components/PartnerCodeChange";
import { CODE_CHANGE_DAYS } from "@/lib/partnerCode";
import { admin } from "@/lib/supabase/admin";
import { fmtMinor } from "@/lib/currency";
import { COMMENT_TEMPLATE, PLAYBOOK, RULES, creatorTip, dmTemplate } from "@/lib/affiliatePlaybook";

export const metadata: Metadata = { title: "Your partner dashboard", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const RETURN_DAYS = 14;
const mix = (by: Record<string, number>) => Object.entries(by).map(([c, v]) => fmtMinor(v, c)).join(" · ") || fmtMinor(0, "USD");
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

export default async function PartnerDashboard({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) notFound();
  const db = admin();
  const { data: aff } = await db.from("affiliates").select("code,name,payout,status,code_changed_at").eq("token", token).maybeSingle();
  if (!aff) notFound();
  const { data: rows } = await db
    .from("orders")
    .select("order_number,amount_total,currency,affiliate_commission,status,created_at")
    .eq("affiliate_code", aff.code)
    .order("created_at", { ascending: false })
    .limit(200);
  const nextAt = aff.code_changed_at ? new Date(aff.code_changed_at).getTime() + CODE_CHANGE_DAYS * 86400000 : 0;
  const nextChange = nextAt > Date.now() ? new Date(nextAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : null;
  const orders = (rows ?? []).filter((o) => o.status !== "cancelled");
  const earned: Record<string, number> = {};
  const ready: Record<string, number> = {};
  for (const o of orders) {
    const c = (o.currency || "usd").toUpperCase();
    const v = o.affiliate_commission || 0;
    earned[c] = (earned[c] || 0) + v;
    if (Date.now() - new Date(o.created_at).getTime() > RETURN_DAYS * 86400000) ready[c] = (ready[c] || 0) + v;
  }

  return (
    <LegalPage title={`Hi, ${aff.name.split(" ")[0]}`}>
      {aff.status !== "active" && <p className="af-warn">Your partner account is paused. Write to support@itflew.com if you think this is a mistake.</p>}
      <p className="af-lead">Bookmark this page. It's private to you.</p>

      <h2>Your code</h2>
      <div className="af-link"><span className="af-big" translate="no">{aff.code}</span><CopyButton text={aff.code} /></div>
      <p className="af-small">Anyone who enters it at checkout gets free shipping, and you earn 20% of their order.</p>
      <details className="af-edit">
        <summary>Change your code</summary>
        <PartnerCodeChange token={token} current={aff.code} nextChange={nextChange} />
      </details>

      <dl className="af-stats">
        <div><dt>Orders</dt><dd>{orders.length}</dd></div>
        <div><dt>Earned</dt><dd translate="no">{mix(earned)}</dd></div>
        <div><dt>Ready to pay</dt><dd translate="no">{mix(ready)}</dd></div>
      </dl>
      <p className="af-small">Commissions become ready to pay {RETURN_DAYS} days after the order and are paid monthly to {aff.payout}. If an order is refunded, its commission is removed, or taken off your next payout if it was already paid.</p>

      <h2>How to get sales</h2>
      <ol className="af-steps">
        {PLAYBOOK.map(([t, b]) => <li key={t}><strong>{t}.</strong> {b}</li>)}
      </ol>

      <h3>Comment reply</h3>
      <div className="af-tpl"><p>{COMMENT_TEMPLATE}</p><CopyButton text={COMMENT_TEMPLATE} /></div>
      <h3>DM message</h3>
      <div className="af-tpl"><p>{dmTemplate(aff.code)}</p><CopyButton text={dmTemplate(aff.code)} /></div>
      <p className="af-small">Change the wording so it sounds like you. Replies that look copy-pasted get hidden.</p>
      <p>{creatorTip(aff.code)}</p>

      <h2>The rules</h2>
      <ul>{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
      <p className="af-small">Full <Link href="/partners#terms">partner terms</Link>.</p>

      <h2>Your orders</h2>
      {orders.length === 0 ? <p>No orders yet. Your first one will show up here.</p> : (
        <ul className="af-orders">
          {orders.slice(0, 50).map((o) => (
            <li key={o.order_number}><span>{day(o.created_at)}</span><span translate="no">{fmtMinor(o.amount_total, o.currency)}</span><strong translate="no">+{fmtMinor(o.affiliate_commission || 0, o.currency)}</strong></li>
          ))}
        </ul>
      )}
    </LegalPage>
  );
}
