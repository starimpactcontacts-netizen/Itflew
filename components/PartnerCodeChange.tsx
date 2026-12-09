"use client";

import { useActionState, useState } from "react";
import { changePartnerCode, type CodeState } from "@/app/actions/affiliate";
import CodePicker from "./CodePicker";

export default function PartnerCodeChange({ token, current, nextChange }: { token: string; current: string; nextChange: string | null }) {
  const [state, action, pending] = useActionState<CodeState, FormData>(changePartnerCode, null);
  const [ok, setOk] = useState(false);
  if (state?.ok) return <p className="cp-ok">✓ {state.message} Your old code stopped working. You can change it again in 10 days.</p>;
  if (nextChange) return <p className="af-small">You can change your code again on {nextChange}.</p>;
  return (
    <form action={action} className="af-change">
      <input type="hidden" name="token" value={token} />
      <CodePicker label="New code" initial={current} token={token} onChange={setOk} />
      {state && !state.ok && <p className="tk-err">{state.message}</p>}
      <button className="tk-btn" disabled={pending || !ok}>{pending ? "Saving…" : "Save new code"}</button>
      <p className="af-small">You can change your code once every 10 days. Your old code stops working straight away, but your sales and earnings stay with you.</p>
    </form>
  );
}
