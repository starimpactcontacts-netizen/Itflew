"use client";

import { useActionState, useState } from "react";
import { changePartnerCode, type FormState } from "@/app/actions/partner";
import CodePicker from "../CodePicker";
import { Msg } from "./Fields";

export default function CodeChange({ current, nextChange }: { current: string; nextChange: string | null }) {
  const [state, action, pending] = useActionState<FormState, FormData>(changePartnerCode, null);
  const [ok, setOk] = useState(false);
  if (state?.ok) return <p className="pt-ok">{state.message} Your old code stopped working. You can change it again in 10 days.</p>;
  if (nextChange) return <p className="pt-hint">You can change your code again on {nextChange}.</p>;
  return (
    <form action={action} className="pt-form">
      <CodePicker label="New code" initial={current} onChange={setOk} />
      <Msg s={state} />
      <button className="pt-btn dark" disabled={pending || !ok}>{pending ? "Saving…" : "Save new code"}</button>
      <p className="pt-hint">Once every 10 days. Your old code stops working straight away; your sales and earnings stay with you.</p>
    </form>
  );
}
