"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { useCart } from "./CartProvider";
import { Analytics } from "@vercel/analytics/next";

const KEY = "itflew-cookies";
type Choice = "all" | "necessary";

function Row({ title, text, right }: { title: string; text: string; right: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="ck-row">
      <div className="ck-row-head">
        <button type="button" className="ck-row-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
          {title}
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d={open ? "M5 15l7-7 7 7" : "M5 9l7 7 7-7"} /></svg>
        </button>
        {right}
      </div>
      {open && <p className="ck-row-text">{text}</p>}
    </div>
  );
}

export default function CookieBanner() {
  const [choice, setChoice] = useState<Choice | null | undefined>(undefined);
  const [prefs, setPrefs] = useState(false);
  const [perf, setPerf] = useState(false);
  // never stand between a shopper and paying: stays out of the way while the bag or checkout is open
  const { open: bagOpen } = useCart();
  const path = usePathname() ?? "";
  const busy = bagOpen || path.startsWith("/checkout");

  useEffect(() => {
    try { setChoice((localStorage.getItem(KEY) as Choice | null) ?? null); } catch { setChoice(null); }
  }, []);

  const pick = (c: Choice) => {
    setChoice(c);
    try { localStorage.setItem(KEY, c); } catch {}
  };

  return (
    <>
      {choice === "all" && <Analytics />}
      {choice === null && !(busy && !prefs) && (
        <div className="ck-wrap">
          <div className={`ck-card${prefs ? "" : " ck-mini"}`} role="dialog" aria-modal="false" aria-label={prefs ? "Privacy preference center" : "Cookie preferences"}>
            {!prefs ? (
              <>
                <button type="button" className="ck-x" aria-label="Close (only necessary cookies)" onClick={() => pick("necessary")}>
                  <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
                <p className="ck-copy">
                  Cookies help us improve the site. <button type="button" className="ck-link" onClick={() => setPrefs(true)}>Settings</button>
                </p>
                <div className="ck-mini-btns">
                  <button type="button" className="ck-text-btn" onClick={() => pick("necessary")}>Decline</button>
                  <button type="button" className="ck-primary" onClick={() => pick("all")}>Accept</button>
                </div>
              </>
            ) : (
              <>
                <button type="button" className="ck-close" aria-label="Back" onClick={() => setPrefs(false)}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M6 6l12 12M18 6L6 18" /></svg>
                </button>
                <div className="ck-scroll">
                  <h2 className="ck-title">Privacy preference center</h2>
                  <p className="ck-copy">
                    When you visit a website, it may store or retrieve information on your browser, mostly in the form of cookies. Most of it is used to make the site work as you expect, like keeping your bag and your settings. You can choose not to allow some types of cookies. Click on the category headings to learn more and change the default settings.
                  </p>
                  <Link href="/privacy#cookies" className="ck-more">More information</Link>
                  <Row
                    title="Strictly Necessary Cookies"
                    text="Needed for the site to work: your bag, checkout, your cookie choice and accessibility settings. They can't be switched off."
                    right={<span className="ck-always">Always Active</span>}
                  />
                  <Row
                    title="Performance Cookies"
                    text="Anonymous visit statistics (Vercel Analytics) that show us which pages are used, so we can make the site better. No ads, no tracking across other sites."
                    right={
                      <button type="button" role="switch" aria-checked={perf} aria-label="Performance cookies" className="ck-switch" onClick={() => setPerf(!perf)}>
                        <span />
                      </button>
                    }
                  />
                </div>
                <button type="button" className="ck-primary" onClick={() => pick(perf ? "all" : "necessary")}>Confirm my choices</button>
              </>
            )}
          </div>
        </div>
      )}
    </>
  );
}
