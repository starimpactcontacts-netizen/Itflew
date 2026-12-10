"use client";

import { useActionState } from "react";
import { resetPassword, type FormState } from "@/app/actions/partner";
import { KeepForm, Msg, OtpField, PasswordField, useGo, withGo } from "./Fields";

export default function ResetForm({ th }: { th: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(withGo(resetPassword), null);
  const going = useGo(state);
  return (
    <KeepForm action={action}>
      <input type="hidden" name="th" value={th} />
      <PasswordField label="New password" autoComplete="new-password" />
      {state?.step === "2fa" && <OtpField autoFocus />}
      <Msg s={state} />
      <button className="pt-btn dark" disabled={pending || going}>{going ? "Opening your dashboard…" : pending ? "Saving…" : "Save new password"}</button>
    </KeepForm>
  );
}
