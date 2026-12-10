"use client";

import Link from "next/link";
import { useActionState } from "react";
import { forgotPassword, type FormState } from "@/app/actions/partner";
import { Field, Msg } from "./Fields";

export default function ForgotForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(forgotPassword, null);
  if (state?.ok) return <div className="pt-form"><Msg s={state} /><p className="pt-alt"><Link href="/partners/login">Back to log in</Link></p></div>;
  return (
    <form action={action} className="pt-form">
      <Field label="Email" name="email" type="email" required maxLength={254} autoComplete="email" />
      <Msg s={state} />
      <button className="pt-btn dark" disabled={pending}>{pending ? "Sending…" : "Email me a reset link"}</button>
      <p className="pt-alt"><Link href="/partners/login">Back to log in</Link></p>
    </form>
  );
}
