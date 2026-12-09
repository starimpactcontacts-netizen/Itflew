"use client";

import { useEffect, useRef, useState } from "react";
import { checkCode } from "@/app/actions/affiliate";
import { cleanCode, codeFormatProblem, randomCode } from "@/lib/partnerCode";

type Status = { ok: boolean; message: string } | null;

// Code input with a live "available / taken" check and a dice button that finds a free random code.
export default function CodePicker({ label = "Your partner code", initial = "", token, random = false, onChange }: { label?: string; initial?: string; token?: string; random?: boolean; onChange?: (ok: boolean) => void }) {
  const [code, setCode] = useState(initial);
  const [status, setStatus] = useState<Status>(null);
  const [rolling, setRolling] = useState(false);
  const seq = useRef(0);

  const check = async (c: string) => {
    const n = ++seq.current;
    const f = codeFormatProblem(c);
    if (f) { setStatus(c ? { ok: false, message: f } : null); onChange?.(false); return false; }
    const r = await checkCode(c, token);
    if (n !== seq.current) return false;
    setStatus(r);
    onChange?.(r.ok);
    return r.ok;
  };

  const roll = async () => {
    setRolling(true);
    for (let i = 0; i < 6; i++) {
      const c = randomCode();
      setCode(c);
      if (await check(c)) break;
    }
    setRolling(false);
  };

  useEffect(() => { if (random && !initial) roll(); }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!code || code === initial) { if (code === initial) { setStatus(null); onChange?.(false); } return; }
    const t = setTimeout(() => check(code), 350);
    return () => clearTimeout(t);
  }, [code]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="cp">
      <div className="cp-row">
        <label className="tk-field">
          <input name="code" value={code} onChange={(e) => setCode(cleanCode(e.target.value))} placeholder=" " autoCapitalize="characters" autoComplete="off" spellCheck={false} translate="no" required />
          <span>{label}</span>
        </label>
        <button type="button" className="cp-dice" onClick={roll} disabled={rolling} aria-label="Pick a random code">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden className={rolling ? "spin" : ""}><rect x="3.5" y="3.5" width="17" height="17" rx="3.5" /><circle cx="8.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" /><circle cx="15.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" /><circle cx="12" cy="12" r="1.2" fill="currentColor" stroke="none" /><circle cx="15.5" cy="8.5" r="1.2" fill="currentColor" stroke="none" /><circle cx="8.5" cy="15.5" r="1.2" fill="currentColor" stroke="none" /></svg>
          <span>Random</span>
        </button>
      </div>
      {status && <p className={status.ok ? "cp-ok" : "cp-bad"}>{status.ok ? "✓ " : ""}{status.message}</p>}
    </div>
  );
}
