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

const FAB_KEY = "itflew-a11y-fab-hidden";

// Footer link: opens the shared panel.
export default function Accessibility() {
  return <button type="button" className="a11y-open" onClick={() => window.dispatchEvent(new Event("itflew:a11y"))}>Accessibility</button>;
}

// Floating accessibility button (dismissable) + the settings panel. Mounted once in the layout.
export function AccessibilityFab() {
  const [open, setOpen] = useState(false);
  const [fab, setFab] = useState(false);
  const [p, setP] = useState<Prefs>(DEFAULTS);

  useEffect(() => {
    setP(read());
    try { setFab(localStorage.getItem(FAB_KEY) !== "1"); } catch { setFab(true); }
    const o = () => setOpen(true);
    window.addEventListener("itflew:a11y", o);
    return () => window.removeEventListener("itflew:a11y", o);
  }, []);
  const hideFab = () => {
    setFab(false);
    try { localStorage.setItem(FAB_KEY, "1"); } catch {}
  };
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
      {fab && !open && (
        <div className="a11y-fab">
          <button type="button" className="a11y-fab-btn" aria-label="Accessibility settings" onClick={() => setOpen(true)}>
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <circle cx="12" cy="4.6" r="1.7" fill="currentColor" stroke="none" />
              <path d="M5 8.4c2.4.7 4.7 1 7 1s4.6-.3 7-1M12 9.4v4.4M12 13.8l-3 6.2M12 13.8l3 6.2" />
            </svg>
          </button>
          <button type="button" className="a11y-fab-x" aria-label="Hide accessibility button (you can still find Accessibility in the footer)" onClick={hideFab}>
            <svg viewBox="0 0 24 24" width="10" height="10" fill="none" stroke="currentColor" strokeWidth="3" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
          </button>
        </div>
      )}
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
