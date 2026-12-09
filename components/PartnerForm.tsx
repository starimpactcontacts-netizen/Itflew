"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useActionState, useEffect } from "react";
import { joinAffiliate, type AffiliateState } from "@/app/actions/affiliate";
import CodePicker from "./CodePicker";

export default function PartnerForm() {
  const [state, action, pending] = useActionState<AffiliateState, FormData>(joinAffiliate, null);
  const router = useRouter();
  useEffect(() => { if (state?.token) router.push(`/partners/me/${state.token}`); }, [state, router]);

  if (state?.ok && !state.token) return <p className="af-done">{state.message}</p>;
  return (
    <form action={action} className="tk-form af-form">
      <label className="tk-field"><input name="name" required maxLength={80} placeholder=" " autoComplete="name" /><span>Your name</span></label>
      <label className="tk-field"><input name="email" type="email" required maxLength={254} placeholder=" " autoComplete="email" /><span>Email</span></label>
      <div><CodePicker random /><p className="af-small af-hint">This is what people type at checkout. Pick any free name, or tap Random until you like one.</p></div>
      <label className="tk-field"><input name="payout" type="email" required maxLength={254} placeholder=" " /><span>PayPal email for payouts</span></label>
      <label className="tk-field"><input name="handle" maxLength={120} placeholder=" " /><span>Social handle (optional)</span></label>
      <label className="af-agree"><input type="checkbox" name="agree" required /> <span>I agree to the <Link href="#terms">partner terms</Link> and will say I'm a paid partner when I share my code.</span></label>
      {state && !state.ok && <p className="tk-err">{state.message}</p>}
      <button className="tk-btn" disabled={pending}>{pending ? "Joining…" : "Join and get my code"}</button>
    </form>
  );
}
