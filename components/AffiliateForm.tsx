"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { joinAffiliate, type AffiliateState } from "@/app/actions/affiliate";

export default function AffiliateForm() {
  const [state, action, pending] = useActionState<AffiliateState, FormData>(joinAffiliate, null);
  const router = useRouter();
  useEffect(() => { if (state?.token) router.push(`/affiliates/me/${state.token}`); }, [state, router]);

  if (state?.ok && !state.token) return <p className="af-done">{state.message}</p>;
  return (
    <form action={action} className="tk-form af-form">
      <label className="tk-field"><input name="name" required maxLength={80} placeholder=" " autoComplete="name" /><span>Your name</span></label>
      <label className="tk-field"><input name="email" type="email" required maxLength={254} placeholder=" " autoComplete="email" /><span>Email</span></label>
      <label className="tk-field"><input name="payout" type="email" required maxLength={254} placeholder=" " /><span>PayPal email for payouts</span></label>
      <label className="tk-field"><input name="handle" maxLength={120} placeholder=" " /><span>Social handle (optional)</span></label>
      <label className="af-agree"><input type="checkbox" name="agree" required /> <span>I agree to the <Link href="#terms">affiliate terms</Link> and will say I earn from my link when I share it.</span></label>
      {state && !state.ok && <p className="tk-err">{state.message}</p>}
      <button className="tk-btn" disabled={pending}>{pending ? "Joining…" : "Join and get my link"}</button>
    </form>
  );
}
