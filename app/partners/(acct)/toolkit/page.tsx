import type { Metadata } from "next";
import Link from "next/link";
import CopyButton from "@/components/CopyButton";
import CodeChange from "@/components/partner/CodeChange";
import { requirePartner } from "@/lib/partnerAuth";
import { CODE_CHANGE_DAYS } from "@/lib/partnerCode";
import { refLink, refLinkShort } from "@/lib/affiliate";
import { COMMENT_TEMPLATE, PLAYBOOK, RULES, creatorTip, dmTemplate } from "@/lib/affiliatePlaybook";

export const metadata: Metadata = { title: "Partner toolkit", robots: { index: false, follow: false } };

export default async function Toolkit() {
  const { partner: p } = await requirePartner();
  const nextAt = p.code_changed_at ? new Date(p.code_changed_at).getTime() + CODE_CHANGE_DAYS * 86400000 : 0;
  const nextChange = nextAt > Date.now() ? new Date(nextAt).toLocaleDateString("en-GB", { day: "numeric", month: "long" }) : null;
  return (
    <>
      <section className="pt-sec">
        <div className="pt-code">
          <p className="pt-kicker">Your code</p>
          <p className="pt-t pt-code-big" translate="no">{p.code}</p>
          <CopyButton text={p.code} label="Copy code" />
          <p className="pt-code-sub">Free shipping for them. 20% of the order for you.</p>
        </div>
        <div className="pt-link">
          <div>
            <p className="pt-kicker">Your link</p>
            <p className="pt-link-url" translate="no">{refLinkShort(p.code)}</p>
            <p className="pt-hint">Put it in your bio. Anyone who taps it gets your code applied automatically, with free shipping, for 30 days.</p>
          </div>
          <CopyButton text={refLink(p.code)} label="Copy link" />
        </div>
        <details className="pt-more">
          <summary>Change your code</summary>
          <CodeChange current={p.code} nextChange={nextChange} />
        </details>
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

      <section className="pt-sec pt-last">
        <h2 className="pt-t">The rules</h2>
        <ul className="pt-terms">{RULES.map((r) => <li key={r}>{r}</li>)}</ul>
        <p className="pt-hint">Full <Link href="/partners#terms">partner terms</Link>.</p>
      </section>
    </>
  );
}
