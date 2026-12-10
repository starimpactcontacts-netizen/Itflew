"use client";

import { useActionState, useState } from "react";
import { changePassword, confirmTotp, disableTotp, savePayout, startTotp, type FormState, type TotpSetup } from "@/app/actions/partner";
import { Field, Msg, OtpField, PasswordField } from "./Fields";

export function PayoutForm({ payout, handle }: { payout: string; handle: string }) {
  const [state, action, pending] = useActionState<FormState, FormData>(savePayout, null);
  return (
    <form action={action} className="pt-form">
      <Field label="PayPal email" name="payout" type="email" maxLength={254} defaultValue={payout} />
      <Field label="Social handle (optional)" name="handle" maxLength={120} defaultValue={handle} />
      <Msg s={state} />
      <button className="pt-btn dark" disabled={pending}>{pending ? "Saving…" : "Save"}</button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState<FormState, FormData>(changePassword, null);
  return (
    <form action={action} className="pt-form">
      <PasswordField label="Current password" name="current" />
      <PasswordField label="New password" name="next" autoComplete="new-password" />
      <Msg s={state} />
      <button className="pt-btn dark" disabled={pending}>{pending ? "Saving…" : "Change password"}</button>
    </form>
  );
}

export function TwoStep({ enabled }: { enabled: boolean }) {
  const [setup, setSetup] = useState<TotpSetup | null>(null);
  const [busy, setBusy] = useState(false);
  const [on, action, pending] = useActionState<FormState, FormData>(confirmTotp, null);
  const [off, offAction, offPending] = useActionState<FormState, FormData>(disableTotp, null);

  if (enabled && !off?.ok) {
    return (
      <form action={offAction} className="pt-form">
        <p className="pt-status"><i className="pt-dot on" />On. You&apos;ll need a code from your authenticator app each time you log in.</p>
        <OtpField />
        <Msg s={off} />
        <button className="pt-btn light-line" disabled={offPending}>{offPending ? "Turning off…" : "Turn off two-step login"}</button>
      </form>
    );
  }
  if (on?.ok) return <p className="pt-status"><i className="pt-dot on" />Two-step login is on. Keep your authenticator app safe.</p>;
  if (setup && "factorId" in setup) {
    return (
      <form action={action} className="pt-form">
        <ol className="pt-mini">
          <li>Open an authenticator app (Google Authenticator, Authy, 1Password or your iPhone&apos;s Passwords app).</li>
          <li>Scan this code, or enter the key by hand.</li>
          <li>Type the 6-digit code it shows.</li>
        </ol>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="pt-qr" src={setup.qr} alt="QR code for your authenticator app" width={200} height={200} />
        <p className="pt-key" translate="no">{setup.secret.match(/.{1,4}/g)?.join(" ")}</p>
        <input type="hidden" name="factorId" value={setup.factorId} />
        <OtpField autoFocus />
        <Msg s={on} />
        <button className="pt-btn dark" disabled={pending}>{pending ? "Checking…" : "Turn on"}</button>
      </form>
    );
  }
  return (
    <div className="pt-form">
      <p className="pt-status"><i className="pt-dot" />Off. Add an authenticator app so nobody can get into your account with just your password.</p>
      {setup && "error" in setup && <p className="pt-err">{setup.error}</p>}
      <button type="button" className="pt-btn dark" disabled={busy} onClick={async () => { setBusy(true); setSetup(await startTotp()); setBusy(false); }}>{busy ? "Starting…" : "Set up two-step login"}</button>
    </div>
  );
}
