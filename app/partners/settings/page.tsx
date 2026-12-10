import type { Metadata } from "next";
import PartnerTop from "../PartnerTop";
import { PasswordForm, PayoutForm, TwoStep } from "@/components/partner/Settings";
import { requirePartner } from "@/lib/partnerAuth";

export const metadata: Metadata = { title: "Partner settings", robots: { index: false, follow: false } };

export default async function Settings() {
  const { partner: p, sb } = await requirePartner();
  const { data } = await sb.auth.mfa.listFactors();
  const twoStep = !!data?.totp?.some((f) => f.status === "verified");
  return (
    <main className="pt">
      <PartnerTop name={p.name} tab="settings" />
      <section className="pt-sec">
        <h2 className="pt-t">Payouts</h2>
        <p className="pt-hint">We pay commissions monthly to this PayPal account.</p>
        <PayoutForm payout={p.payout} handle={p.handle ?? ""} />
      </section>
      <section className="pt-sec">
        <h2 className="pt-t">Two-step login</h2>
        <TwoStep enabled={twoStep} />
      </section>
      <section className="pt-sec">
        <h2 className="pt-t">Password</h2>
        <PasswordForm />
      </section>
      <section className="pt-sec pt-last">
        <h2 className="pt-t">Account</h2>
        <p className="pt-body">Signed in as {p.email}. To change your email or close your account, write to support@itflew.com.</p>
      </section>
    </main>
  );
}
