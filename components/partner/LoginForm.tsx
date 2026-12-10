"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logIn, logIn2fa, type FormState } from "@/app/actions/partner";
import { Field, Msg, OtpField, PasswordField } from "./Fields";

export default function LoginForm({ twoStep = false }: { twoStep?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(logIn, null);
  const [state2, action2, pending2] = useActionState<FormState, FormData>(logIn2fa, null);
  if (twoStep || state?.step === "2fa") {
    return (
      <form action={action2} className="pt-form">
        <p className="pt-lead">Open your authenticator app and enter the code for It Flew!.</p>
        <OtpField autoFocus />
        <Msg s={state2} />
        <button className="pt-btn dark" disabled={pending2}>{pending2 ? "Checking…" : "Verify"}</button>
      </form>
    );
  }
  return (
    <form action={action} className="pt-form">
      <Field label="Email" name="email" type="email" required maxLength={254} autoComplete="email" />
      <PasswordField />
      <Msg s={state} />
      <button className="pt-btn dark" disabled={pending}>{pending ? "Logging in…" : "Log in"}</button>
      <p className="pt-alt"><Link href="/partners/forgot">Forgot your password?</Link></p>
      <p className="pt-alt">New here? <Link href="/partners/join">Become a partner</Link></p>
    </form>
  );
}
