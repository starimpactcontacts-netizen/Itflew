"use client";

import { useEffect, useState } from "react";
import { A11Y_KEY as KEY } from "@/lib/a11y";

// Accessibility & display settings. Saved per browser, applied as data attributes on <html>
// (an inline script in the layout applies them before the first paint).
type Prefs = { theme: "light" | "dark"; text: boolean; motion: boolean; links: boolean };
const DEFAULTS: Prefs = { theme: "light", text: false, motion: false, links: false };

function read(): Prefs {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(KEY) || "{}") }; } catch { return DEFAULTS; }
}

function apply(p: Prefs) {
  const d = document.documentElement.dataset;
  d.theme = p.theme;
  if (p.text) d.text = "lg"; else delete d.text;
  if (p.motion) d.motion = "reduce"; else delete d.motion;
  if (p.links) d.links = "underline"; else delete d.links;
}

function Switch({ label, hint, on, set }: { label: string; hint: string; on: boolean; set: (v: boolean) => void }) {
  return (
    <div className="a11y-row">
      <div>
        <p className="a11y-label">{label}</p>
        <p className="a11y-hint">{hint}</p>
      </div>
      <button type="button" role="switch" aria-checked={on} aria-label={label} className="a11y-switch" onClick={() => set(!on)}>
        <span />
      </button>
    </div>
  );
}

export default function Accessibility() {
  const [open, setOpen] = useState(false);
  const [p, setP] = useState<Prefs>(DEFAULTS);

  useEffect(() => { setP(read()); }, []);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  }, [open]);

  const update = (patch: Partial<Prefs>) => {
    const next = { ...p, ...patch };
    setP(next);
    apply(next);
    try { localStorage.setItem(KEY, JSON.stringify(next)); } catch {}
  };

  return (
    <>
      <button type="button" className="a11y-open" onClick={() => setOpen(true)}>Accessibility</button>
      {open && (
        <div className="a11y-wrap" onClick={() => setOpen(false)}>
          <div className="a11y-panel" role="dialog" aria-modal="true" aria-labelledby="a11y-title" onClick={(e) => e.stopPropagation()}>
            <div className="a11y-head">
              <h2 id="a11y-title">Accessibility</h2>
              <button type="button" className="a11y-x" aria-label="Close" onClick={() => setOpen(false)} autoFocus>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg>
              </button>
            </div>

            <p className="a11y-label">Appearance</p>
            <div className="a11y-seg" role="radiogroup" aria-label="Appearance">
              {(["light", "dark"] as const).map((t) => (
                <button key={t} type="button" role="radio" aria-checked={p.theme === t} className={p.theme === t ? "on" : ""} onClick={() => update({ theme: t })}>
                  {t === "light" ? "Normal" : "Dark"}
                </button>
              ))}
            </div>

            <Switch label="Larger text" hint="Makes everything on the site bigger." on={p.text} set={(v) => update({ text: v })} />
            <Switch label="Reduce motion" hint="Stops animations, snow and the floating parade." on={p.motion} set={(v) => update({ motion: v })} />
            <Switch label="Underline links" hint="Makes every link easy to spot." on={p.links} set={(v) => update({ links: v })} />

            <button type="button" className="a11y-reset" onClick={() => update(DEFAULTS)}>Reset to default</button>
          </div>
        </div>
      )}
    </>
  );
}
