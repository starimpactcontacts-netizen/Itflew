"use client";

import { useActionState } from "react";
import { requestPayout, type FormState } from "@/app/actions/partner";
import { KeepForm, Msg } from "./Fields";

export default function PayoutButton({ disabled }: { disabled: boolean }) {
  const [state, action, pending] = useActionState<FormState, FormData>(requestPayout, null);
  return (
    <KeepForm action={action} className="pe-pay">
      <button className="pt-btn dark" disabled={disabled || pending || !!state?.ok}>{pending ? "Requesting…" : "Request payout"}</button>
      <Msg s={state} />
    </KeepForm>
  );
}
