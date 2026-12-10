import type { Metadata } from "next";
import { PasswordForm, PayoutForm, TwoStep } from "@/components/partner/Settings";
import { requirePartner } from "@/lib/partnerAuth";

export const metadata: Metadata = { title: "Partner settings", robots: { index: false, follow: false } };

export default async function Settings() {
  const { partner: p, twoStep } = await requirePartner();
  return (
    <>
      <section className="pt-sec">
        <div className="pt-payhead">
          <h2 className="pt-t">Payouts</h2>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/brand/paypal.svg" alt="PayPal" width={124} height={33} className="pt-paypal" />
        </div>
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
    </>
  );
}
