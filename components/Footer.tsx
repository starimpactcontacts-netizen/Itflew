import TrustpilotBadge from "./TrustpilotBadge";
import Link from "next/link";
import Image from "next/image";
import WaitlistForm from "./WaitlistForm";
import ChatLink from "./ChatLink";
import Accessibility from "./Accessibility";

const COLS: { title: string; links: [string, string][] }[] = [
  { title: "Shop", links: [["Fly Thread Pro", "/products/fly-thread-pro"], ["Fly Thread", "/products/fly-thread"], ["Fly Ring", "/products/fly-ring"], ["How it flies", "/#how"], ["Gift ideas", "/#now-showing"]] },
  { title: "Services", links: [["Track your order", "/track"], ["Shipping & returns", "/shipping-returns"], ["FAQ's", "/products/fly-thread#faq"], ["Contact us", "/contact"]] },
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
        <details>
          <summary>Help<i aria-hidden /></summary>
          <Help />
        </details>
        {COLS.map((c) => (
          <details key={c.title}>
            <summary>{c.title}<i aria-hidden /></summary>
            <ul className="lvf-list">
              {c.links.map(([l, h]) => <li key={l}><Link href={h}>{l}</Link></li>)}
            </ul>
          </details>
        ))}
      </div>

      <div className="lvf-bar">
        <p className="lvf-ship">Originated in Stockholm, Sweden · Shipping worldwide</p>
        <nav className="lvf-legal" aria-label="Legal">
          <a href="/sitemap.xml">Sitemap</a>
          <Link href="/privacy">Legal &amp; privacy</Link>
          <Link href="/terms">Terms of sale</Link>
          <Link href="/privacy#cookies">Cookies</Link>
          <Accessibility />
        </nav>
      </div>
      <div className="lvf-mark">
        <Image src="/wordmark-black.png" alt="It Flew!" width={672} height={140} />
        <p>© {new Date().getFullYear()} Viral Cartel Inc. All rights reserved.</p>
      </div>

      {/* fine print */}
      <div className="lvf-fine">
        <p>Company: It Flew! (itflew.com) is a brand owned and operated by Viral Cartel Inc., a corporation incorporated in the State of Delaware, USA. The Viral Cartel team originated in Stockholm, Sweden, and It Flew! is run by that team from Stockholm. It Flew! was founded in summer 2026 and launched in November 2026.</p>
        <p>Registration: Viral Cartel Inc. is registered in Delaware, not with the Swedish Companies Registration Office (Bolagsverket), so it has a US registration and no Swedish organisation number (organisationsnummer). Because the company is American, prices are set in US dollars.</p>
        <p>Press: Our team, as featured in <a href="https://www.businessinsider.com/hollywood-trailers-tiktok-edits-teen-viral-cartel-2025-12" target="_blank" rel="noopener noreferrer">Business Insider</a> (December 2025), covering Viral Cartel Inc. for turning Hollywood trailers into viral TikTok edits.</p>
        <p>Payments: All payments are processed securely by Stripe. Card details are encrypted and never touch our servers. Prices are shown in US dollars.</p>
        <p>Shipping: Flat $7 per order, shipped worldwide with tracking. Holiday season: orders ship within 1–3 business days and usually arrive in 7–15 business days, depending on location.</p>
        <p>Returns: Unused items can be returned within 30 days of delivery for a full refund of the item price. Items that arrive damaged are replaced free of charge. See <Link href="/shipping-returns">Shipping &amp; Returns</Link> and <Link href="/terms">Terms of Sale</Link>.</p>
        <p>Support: Real people answer every message at <a href="mailto:support@itflew.com">support@itflew.com</a>. Read and write reviews on <a href="https://www.trustpilot.com/review/itflew.com" target="_blank" rel="noopener noreferrer">Trustpilot</a>.</p>
        <p>Results shown in videos and photos are for illustration. Tricks take a little practice, and how hidden the thread is depends on lighting and distance.</p>
        <p>Business Insider is a trademark of Insider, Inc. Stripe, Apple Pay, Google Pay and Trustpilot are trademarks of their respective owners. Mention of a publication does not imply its endorsement of It Flew! products.</p>
        <a href="https://www.businessinsider.com/hollywood-trailers-tiktok-edits-teen-viral-cartel-2025-12" target="_blank" rel="noopener noreferrer" className="lvf-press" aria-label="Business Insider article about our team">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/press/business-insider.webp" alt="Business Insider" width={3714} height={1280} loading="lazy" />
        </a>
      </div>
    </footer>
  );
}
