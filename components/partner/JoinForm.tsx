"use client";

import Link from "next/link";
import { useActionState } from "react";
import { signUp, type FormState } from "@/app/actions/partner";
import CodePicker from "../CodePicker";
import { Field, KeepForm, Msg, PasswordField, useGo, withGo } from "./Fields";

export default function JoinForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(withGo(signUp), null);
  const going = useGo(state);
  return (
    <KeepForm action={action}>
      <Field label="Your name" name="name" required maxLength={80} autoComplete="name" />
      <Field label="Email" name="email" type="email" required maxLength={254} autoComplete="email" />
      <div><PasswordField label="Create a password" autoComplete="new-password" /><p className="pt-hint">At least 8 characters.</p></div>
      <div>
        <CodePicker random />
        <p className="pt-hint">What people type at checkout. Type your own or tap Random. You can change it later.</p>
      </div>
      <input name="website" tabIndex={-1} autoComplete="off" className="pt-hp" aria-hidden />
      <label className="pt-check"><input type="checkbox" name="agree" required /><span>I agree to the <Link href="/partners#terms">partner terms</Link> and will say I&apos;m a paid partner when I share my code.</span></label>
      <Msg s={state} />
      <button className="pt-btn dark" disabled={pending || going}>{going ? "Opening your dashboard…" : pending ? "Creating your account…" : "Join now"}</button>
      <p className="pt-alt">Already a partner? <Link href="/partners/login">Log in</Link></p>
    </KeepForm>
  );
}
