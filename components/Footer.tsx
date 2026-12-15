import TrustpilotBadge, { TRUSTPILOT_URL } from "./TrustpilotBadge";
import Link from "next/link";
import Image from "next/image";
import WaitlistForm from "./WaitlistForm";
import ChatLink from "./ChatLink";
import Accessibility from "./Accessibility";
import PressFine from "./PressFine";
import { LanguageLink } from "./LanguagePrompt";

const PAY: [string, string][] = [["apple-pay", "Apple Pay"], ["google-pay", "Google Pay"], ["visa", "Visa"], ["mastercard", "Mastercard"], ["amex", "American Express"], ["discover", "Discover"]];

const COLS: { title: string; links: [string, string][] }[] = [
  { title: "Shop", links: [["Fly Thread Max", "/products/fly-thread-max"], ["Fly Thread Pro 2026", "/products/fly-thread-pro-2026"], ["Fly Thread Pro", "/products/fly-thread-pro"], ["Fly Thread Mini", "/products/fly-thread"], ["Fly Ring", "/products/fly-ring"], ["How it flies", "/#how"], ["Gift ideas", "/#now-showing"]] },
  { title: "Services", links: [["Track your order", "/track"], ["Shipping & returns", "/shipping-returns"], ["FAQ's", "/products/fly-thread#faq"], ["Contact us", "/contact"], ["Become a partner", "/partners"]] },
  { title: "About It Flew!", links: [["Our story", "/about"], ["Stockholm, Sweden", "/about"], ["Terms of sale", "/terms"], ["Privacy policy", "/privacy"]] },
];

function Help() {
  return (
    <>
      <p className="lvf-p">
        Our team is available at <a href="mailto:support@itflew.com">support@itflew.com</a>.
        <br />
        You can also <ChatLink />.
      </p>
      <ul className="lvf-list">
        <li><Link href="/track">Track your order</Link></li>
        <li><Link href="/shipping-returns">Shipping &amp; returns</Link></li>
        <li><Link href="/contact">Contact us</Link></li>
      </ul>
    </>
  );
}

function Connect() {
  return (
    <>
      <p className="lvf-p">
        Sign up for It Flew! emails and get 10% off your first order, plus new tricks and drops before anyone else.
      </p>
      <WaitlistForm />
      <p className="lvf-follow">Follow us</p>
      <div className="lvf-social">
        <a href="https://www.instagram.com/itflewmagic" target="_blank" rel="noopener noreferrer" aria-label="It Flew! on Instagram (opens in a new tab)">
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.3" cy="6.7" r="1.1" fill="currentColor" stroke="none" /></svg>
        </a>
        <a href="https://www.tiktok.com/@itflew.com" target="_blank" rel="noopener noreferrer" aria-label="It Flew! on TikTok (opens in a new tab)">
          <svg viewBox="0 0 24 24" width="20" height="22" fill="currentColor" aria-hidden><path d="M16.5 2h-3.2v13.2a3 3 0 1 1-2.6-3V9a6.2 6.2 0 1 0 5.8 6.2V8.6a7.6 7.6 0 0 0 4.3 1.4V6.8a4.3 4.3 0 0 1-4.3-4.3z" /></svg>
        </a>
      </div>
      <TrustpilotBadge className="tp-foot" />
    </>
  );
}

// Louis Vuitton-style footer: four columns on desktop, accordions on phones, bottom bar, centred wordmark.
export default function Footer() {
  return (
    <footer className="lvf" id="list">
      {/* desktop */}
      <div className="lvf-grid">
        <div>
          <h2 className="lvf-h">Help</h2>
          <Help />
        </div>
        {COLS.slice(1).map((c) => (
          <div key={c.title}>
            <h2 className="lvf-h">{c.title}</h2>
            <ul className="lvf-list">
              {c.links.map(([l, h]) => <li key={l}><Link href={h}>{l}</Link></li>)}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="lvf-h">Connect</h2>
          <Connect />
        </div>
      </div>

      {/* phones */}
      <div className="lvf-acc">
        <div className="lvf-connect">
          <h2 className="lvf-h">Connect</h2>
          <Connect />
        </div>
      </div>

      <PressFine />

      <div className="lvf-acc">
        <details>
          <summary><span>Help</span><i aria-hidden /></summary>
          <Help />
        </details>
        {COLS.map((c) => (
          <details key={c.title}>
            <summary><span>{c.title}</span><i aria-hidden /></summary>
            <ul className="lvf-list">
              {c.links.map(([l, h]) => <li key={l}><Link href={h}>{l}</Link></li>)}
            </ul>
          </details>
        ))}
      </div>

      <div className="lvf-trust">
        <ul className="lvf-pay" aria-label="Accepted payment methods">
          {PAY.map(([f, n]) => (
            // eslint-disable-next-line @next/next/no-img-element
            <li key={f}><img src={`/pay/${f}.svg`} alt={n} width={50} height={31} loading="lazy" /></li>
          ))}
        </ul>
        <div className="lvf-badges">
          <span className="lvf-badge" translate="no" aria-label="Secure checkout powered by Stripe">
            Powered by
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/pay/stripe.svg" alt="Stripe" width={48} height={20} loading="lazy" />
          </span>
          <a className="lvf-badge" translate="no" href={TRUSTPILOT_URL} target="_blank" rel="noopener noreferrer" aria-label="Review us on Trustpilot (opens in a new tab)">
            Review us on
            <b><svg viewBox="0 0 24 24" width="17" height="17" aria-hidden><path fill="#00b67a" d="M17.227 16.67l2.19 6.742-7.413-5.388 5.223-1.354zM24 9.31h-9.165L12.005.589l-2.84 8.723L0 9.3l7.422 5.397-2.84 8.714 7.422-5.388 4.583-3.326L24 9.311z" /></svg>Trustpilot</b>
          </a>
        </div>
      </div>

      <div className="lvf-bar">
        <p className="lvf-ship">Originated in Stockholm, Sweden · Shipping worldwide</p>
        <nav className="lvf-legal" aria-label="Legal">
          <a href="/sitemap.xml">Sitemap</a>
          <Link href="/privacy">Legal &amp; privacy</Link>
          <Link href="/terms">Terms of sale</Link>
          <Link href="/privacy#cookies">Cookies</Link>
          <Accessibility />
          <LanguageLink />
        </nav>
      </div>
      <div className="lvf-mark">
        <Image src="/wordmark-black.png" alt="It Flew!" width={672} height={140} />
        <p>© {new Date().getFullYear()} Viral Cartel Inc. All rights reserved.</p>
      </div>

      {/* fine print */}
    </footer>
  );
}
