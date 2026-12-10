"use client";

import { useActionState } from "react";
import { resetPassword, type FormState } from "@/app/actions/partner";
import { Msg, OtpField, PasswordField } from "./Fields";

export default function ResetForm({ th }: { th: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(resetPassword, null);
  return (
    <form action={action} className="pt-form">
      <input type="hidden" name="th" value={th} />
      <PasswordField label="New password" autoComplete="new-password" />
      {state?.step === "2fa" && <OtpField autoFocus />}
      <Msg s={state} />
      <button className="pt-btn dark" disabled={pending}>{pending ? "Saving…" : "Save new password"}</button>
    </form>
  );
}
