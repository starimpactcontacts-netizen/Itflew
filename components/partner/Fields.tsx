"use client";

import { useState } from "react";

export function Field({ label, ...p }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return <label className="tk-field"><input placeholder=" " {...p} /><span>{label}</span></label>;
}

export function PasswordField({ label = "Password", name = "password", autoComplete = "current-password" }: { label?: string; name?: string; autoComplete?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="pt-pw">
      <label className="tk-field"><input name={name} type={show ? "text" : "password"} required minLength={name === "current" ? 1 : 8} maxLength={72} placeholder=" " autoComplete={autoComplete} /><span>{label}</span></label>
      <button type="button" className="pt-show" onClick={() => setShow(!show)}>{show ? "Hide" : "Show"}</button>
    </div>
  );
}

export function OtpField({ autoFocus = false }: { autoFocus?: boolean }) {
  return <label className="tk-field pt-otp"><input name="otp" inputMode="numeric" pattern="[0-9 ]*" maxLength={7} autoComplete="one-time-code" placeholder=" " required autoFocus={autoFocus} /><span>6-digit code</span></label>;
}

export const Msg = ({ s }: { s: { ok?: boolean; message?: string } | null }) => (s?.message ? <p className={s.ok ? "pt-ok" : "pt-err"} role="status">{s.message}</p> : null);
