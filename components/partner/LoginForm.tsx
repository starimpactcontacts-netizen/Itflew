"use client";

import Link from "next/link";
import { useActionState } from "react";
import { logIn, logIn2fa, type FormState } from "@/app/actions/partner";
import { Field, KeepForm, Msg, OtpField, PasswordField, useGo, withGo } from "./Fields";

export default function LoginForm({ twoStep = false }: { twoStep?: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(withGo(logIn), null);
  const [state2, action2, pending2] = useActionState<FormState, FormData>(withGo(logIn2fa), null);
  const going = useGo(state);
  const going2 = useGo(state2);
  if (twoStep || state?.step === "2fa") {
    return (
      <KeepForm action={action2}>
        <p className="pt-lead">Open your authenticator app and enter the code for It Flew!.</p>
        <OtpField autoFocus />
        <Msg s={state2} />
        <button className="pt-btn dark" disabled={pending2 || going2}>{going2 ? "Opening your dashboard…" : pending2 ? "Checking…" : "Verify"}</button>
      </KeepForm>
    );
  }
  return (
    <KeepForm action={action}>
      <Field label="Email" name="email" type="email" required maxLength={254} autoComplete="email" />
      <PasswordField />
      <Msg s={state} />
      <button className="pt-btn dark" disabled={pending || going}>{going ? "Opening your dashboard…" : pending ? "Logging in…" : "Log in"}</button>
      <p className="pt-alt"><Link href="/partners/forgot">Forgot your password?</Link></p>
      <p className="pt-alt">New here? <Link href="/partners/join">Become a partner</Link></p>
    </KeepForm>
  );
}
