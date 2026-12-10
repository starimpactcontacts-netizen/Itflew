"use client";

import { useState, useTransition } from "react";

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

// After sign-up / log-in the server says where to go. Navigate the moment the answer arrives:
// setting the login cookie re-renders the page and can unmount the form before an effect would run.
export function withGo<S extends { go?: string } | null>(fn: (s: S, fd: FormData) => Promise<S>) {
  return async (s: S, fd: FormData) => {
    const r = await fn(s, fd);
    if (r?.go) window.location.assign(r.go);
    return r;
  };
}

export const useGo = (s: { go?: string } | null) => !!s?.go;

export const Msg = ({ s }: { s: { ok?: boolean; message?: string } | null }) => (s?.message ? <p className={s.ok ? "pt-ok" : "pt-err"} role="status">{s.message}</p> : null);

// Submits a server action without React's automatic form reset, so a typo never wipes what was typed.
export function KeepForm({ action, className = "pt-form", children }: { action: (fd: FormData) => void; className?: string; children: React.ReactNode }) {
  const [, start] = useTransition();
  return (
    <form className={className} onSubmit={(e) => { e.preventDefault(); const fd = new FormData(e.currentTarget); start(() => action(fd)); }}>
      {children}
    </form>
  );
}
