"use client";

import { useEffect, useState } from "react";
import { CURRENCIES, CUR_CODES, fmt, shipPrice, type Cur } from "@/lib/currency";
import { readCurrency, setCurrency } from "@/lib/useCurrency";

// Suggests a language from the visitor's country, then translates the page with Google Translate.
// Prices follow the visitor's currency (lib/currency.ts); the chooser can change both.
const KEY = "itflew-lang";

const BY_COUNTRY: Record<string, string> = {
  SE: "sv", DE: "de", AT: "de", CH: "de", LI: "de", FR: "fr", BE: "fr", LU: "fr", MC: "fr", ES: "es", MX: "es", AR: "es", CO: "es",
  CL: "es", PE: "es", UY: "es", IT: "it", NL: "nl", PT: "pt", BR: "pt", DK: "da", NO: "no", FI: "fi", PL: "pl", TR: "tr", JP: "ja",
  KR: "ko", CN: "zh-CN", TW: "zh-TW", HK: "zh-TW", SA: "ar", AE: "ar", EG: "ar", QA: "ar", KW: "ar", RU: "ru", UA: "uk", GR: "el",
  CZ: "cs", HU: "hu", RO: "ro", IL: "iw", TH: "th", VN: "vi", ID: "id", HR: "hr", SK: "sk", SI: "sl", BG: "bg", RS: "sr", EE: "et",
  LV: "lv", LT: "lt", IS: "is",
};
const LANGS = ["en", "sv", "da", "no", "fi", "de", "fr", "es", "it", "nl", "pt", "pl", "cs", "sk", "hu", "ro", "hr", "sl", "bg", "sr", "el", "et", "lv", "lt", "is", "tr", "ru", "uk", "ar", "iw", "ja", "ko", "zh-CN", "zh-TW", "th", "vi", "id"];

function langName(code: string) {
  const c = code === "iw" ? "he" : code === "no" ? "nb" : code;
  try {
    const own = new Intl.DisplayNames([c], { type: "language" }).of(c) || code;
    return own.charAt(0).toLocaleUpperCase(c) + own.slice(1);
  } catch { return code; }
}
function countryName(cc: string) {
  try { return new Intl.DisplayNames(["en"], { type: "region" }).of(cc) || cc; } catch { return cc; }
}
function current(): string {
  const m = document.cookie.match(/(?:^|; )googtrans=\/en\/([^;]+)/);
  return m ? decodeURIComponent(m[1]) : "en";
}
function setCookie(lang: string) {
  const host = location.hostname;
  const doms = ["", host, host.split(".").slice(-2).join(".")].filter((d, i, a) => a.indexOf(d) === i);
  for (const d of doms) {
    const dom = d ? `; domain=${d.includes(".") ? "." + d.replace(/^\./, "") : d}` : "";
    if (lang === "en") document.cookie = `googtrans=; path=/; max-age=0${dom}`;
    else document.cookie = `googtrans=/en/${lang}; path=/; max-age=31536000${dom}`;
  }
}
// Keep dollar amounts in plain text untranslated (the translator otherwise swaps "$49" for "49 kr").
const MONEY = /\s?(?:(?:US|CA|A|NZ)?\$\s?\d[\d,.]*|[€£]\s?\d[\d,.]*|\d[\d,.]*\s?(?:kr|zł|CHF|€)|CHF\s?\d[\d,.]*|It Flew!?|Fly Thread Pro|Fly Thread Mini|Fly Thread|Fly Ring|Viral Cartel Inc\.?)\s?/g; // surrounding spaces stay inside the span so the translator keeps them
function protectMoney(root: Node) {
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode: (n) => {
      const p = n.parentElement;
      if (!p || !MONEY.test(n.nodeValue || "")) return NodeFilter.FILTER_REJECT;
      MONEY.lastIndex = 0;
      if (p.closest('[translate="no"], .notranslate, script, style, textarea, input')) return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT;
    },
  });
  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);
  for (const t of nodes) {
    const text = t.nodeValue || "";
    const frag = document.createDocumentFragment();
    let last = 0;
    text.replace(MONEY, (m, i: number) => {
      frag.append(text.slice(last, i));
      const s = document.createElement("span");
      s.setAttribute("translate", "no");
      s.className = "notranslate";
      s.textContent = m;
      frag.append(s);
      last = i + m.length;
      return m;
    });
    frag.append(text.slice(last));
    t.replaceWith(frag);
  }
}
// Translated pages move text nodes around; stop React from crashing when it can't find them.
function patchDom() {
  const w = window as unknown as { __gtPatched?: boolean };
  if (w.__gtPatched) return;
  w.__gtPatched = true;
  const rc = Node.prototype.removeChild;
  Node.prototype.removeChild = function <T extends Node>(this: Node, child: T): T {
    if (child.parentNode !== this) return child;
    return rc.call(this, child) as T;
  };
  const ib = Node.prototype.insertBefore;
  Node.prototype.insertBefore = function <T extends Node>(this: Node, node: T, ref: Node | null): T {
    if (ref && ref.parentNode !== this) return ib.call(this, node, null) as T;
    return ib.call(this, node, ref) as T;
  };
}
function loadTranslate() {
  if (document.getElementById("gt-script")) return;
  patchDom();
  protectMoney(document.body);
  new MutationObserver((ms) => ms.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1 && !(n as Element).closest(".skiptranslate")) protectMoney(n); }))).observe(document.body, { childList: true, subtree: true });
  const w = window as unknown as { googleTranslateElementInit?: () => void; google?: { translate: { TranslateElement: new (o: object, id: string) => unknown } } };
  w.googleTranslateElementInit = () => { if (w.google) new w.google.translate.TranslateElement({ pageLanguage: "en", autoDisplay: false }, "gt-el"); };
  const s = document.createElement("script");
  s.id = "gt-script";
  s.src = "https://translate.google.com/translate_a/element.js?cb=googleTranslateElementInit";
  s.async = true;
  document.body.appendChild(s);
}

export default function LanguagePrompt() {
  const [open, setOpen] = useState(false);
  const [country, setCountry] = useState("");
  const [lang, setLang] = useState("en");
  const [cur, setCur] = useState<Cur>("USD");

  useEffect(() => {
    const now = current();
    setLang(now);
    setCur(readCurrency());
    if (now !== "en") loadTranslate();
    const o = () => { setLang(current()); setCur(readCurrency()); setOpen(true); };
    window.addEventListener("itflew:lang", o);
    let seen = false;
    try { seen = !!localStorage.getItem(KEY); } catch {}
    let t: ReturnType<typeof setTimeout> | undefined;
    if (!seen && now === "en") {
      fetch("/api/geo").then((r) => r.json()).then(({ country: cc }: { country: string }) => {
        const l = BY_COUNTRY[cc];
        if (!cc || !l) return;
        setCountry(cc);
        setLang(l);
        t = setTimeout(() => setOpen(true), 1200);
      }).catch(() => {});
    }
    return () => { window.removeEventListener("itflew:lang", o); if (t) clearTimeout(t); };
  }, []);

  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", esc);
    return () => window.removeEventListener("keydown", esc);
  });

  const close = () => {
    setOpen(false);
    try { localStorage.setItem(KEY, current()); } catch {}
  };
  const confirm = () => {
    try { localStorage.setItem(KEY, lang); } catch {}
    if (cur !== readCurrency()) setCurrency(cur);
    if (lang === current()) { setOpen(false); return; }
    setCookie(lang);
    location.reload();
  };

  return (
    <>
      <div id="gt-el" hidden />
      {open && (
        <div className="lang-wrap" onClick={close}>
          <div className="lang-panel notranslate" translate="no" role="dialog" aria-modal="true" aria-labelledby="lang-title" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="lang-x" aria-label="Close" onClick={close}>
              <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg>
            </button>
            <h2 id="lang-title">Change language?</h2>
            <p className="lang-text">
              {country ? <>You are visiting from {countryName(country)}. Would you like to view It Flew! in {langName(lang)}?</> : <>Choose the language you want to view It Flew! in.</>}
            </p>
            <label className="lang-label" htmlFor="lang-select">Language</label>
            <div className="lang-select">
              <select id="lang-select" value={lang} onChange={(e) => setLang(e.target.value)}>
                {LANGS.map((l) => <option key={l} value={l}>{langName(l)}{l === "en" ? "" : ` (${new Intl.DisplayNames(["en"], { type: "language" }).of(l === "iw" ? "he" : l === "no" ? "nb" : l)})`}</option>)}
              </select>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
            </div>
            <label className="lang-label" htmlFor="lang-cur">Currency</label>
            <div className="lang-select">
              <select id="lang-cur" value={cur} onChange={(e) => setCur(e.target.value as Cur)}>
                {CUR_CODES.map((c) => <option key={c} value={c}>{CURRENCIES[c].name} ({c})</option>)}
              </select>
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M6 9l6 6 6-6" /></svg>
            </div>
            <button type="button" className="lang-go" onClick={confirm}>Confirm</button>
            <p className="lang-note">{country ? `We ship to ${countryName(country)}. ` : "We ship worldwide. "}{fmt(shipPrice(cur), cur)} tracked shipping. Prices in {CURRENCIES[cur].name}.</p>
          </div>
        </div>
      )}
    </>
  );
}

// Footer link that reopens the language chooser.
export function LanguageLink() {
  const [l, setL] = useState("en");
  useEffect(() => setL(current()), []);
  return <button type="button" className="a11y-open notranslate" translate="no" onClick={() => window.dispatchEvent(new Event("itflew:lang"))}>Language: {langName(l)}</button>;
}
