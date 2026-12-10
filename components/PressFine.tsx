"use client";

import Link from "next/link";
import { ExpressPrice, ShipPrice } from "./Price";
import { usePathname } from "next/navigation";

// Company fine print under the Business Insider logo. Homepage only, rendered inside the footer below Connect.
export default function PressFine() {
  if (usePathname() !== "/") return null;
  return (
    <section className="press" aria-label="Who we are">
      <p className="press-kicker">Our team, as featured in</p>
      <a href="https://www.businessinsider.com/hollywood-trailers-tiktok-edits-teen-viral-cartel-2025-12" target="_blank" rel="noopener noreferrer" className="press-logo" aria-label="Read the Business Insider article about Viral Cartel">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/press/business-insider.webp" alt="Business Insider" width={3714} height={1280} loading="lazy" />
      </a>
      <div className="press-fine">
        <p>Company: It Flew! (itflew.com) is a brand owned and operated by Viral Cartel Inc., a corporation incorporated in the State of Delaware, USA. The Viral Cartel team originated in Stockholm, Sweden, and It Flew! is run by that team from Stockholm. It Flew! was founded in summer 2026 and launched in November 2026.</p>
        <p>Registration: Viral Cartel Inc. is registered in Delaware, not with the Swedish Companies Registration Office (Bolagsverket), so it has a US registration and no Swedish organisation number (organisationsnummer). Prices are set by the company in US dollars, with fixed local prices in EUR, GBP, SEK, NOK, DKK, CHF, CAD, AUD, NZD and PLN.</p>
        <p>Press: Our team, as featured in <a href="https://www.businessinsider.com/hollywood-trailers-tiktok-edits-teen-viral-cartel-2025-12" target="_blank" rel="noopener noreferrer">Business Insider</a> (December 2025), covering Viral Cartel Inc. for turning Hollywood trailers into viral TikTok edits.</p>
        <p>Payments: All payments are processed securely by Stripe. Card details are encrypted and never touch our servers. Prices are shown and charged in your local currency where we offer one, otherwise in US dollars, so there are no conversion surprises at checkout.</p>
        <p>Shipping: One flat rate per order (<ShipPrice />), shipped worldwide with tracking. Holiday season: orders ship within 1–3 business days and usually arrive in 7–15 business days, depending on location. Express shipping (<ExpressPrice />) arrives in 3–5 business days.</p>
        <p>Returns: Unused items can be returned within 14 days of delivery for a full refund of the item price. Items that arrive damaged are replaced free of charge. See <Link href="/shipping-returns">Shipping &amp; Returns</Link> and <Link href="/terms">Terms of Sale</Link>.</p>
        <p>Support: Real people answer every message at <a href="mailto:support@itflew.com">support@itflew.com</a>. Read and write reviews on <a href="https://www.trustpilot.com/review/itflew.com" target="_blank" rel="noopener noreferrer">Trustpilot</a>.</p>
        <p>Results shown in videos and photos are for illustration. Tricks take a little practice, and how hidden the thread is depends on lighting and distance.</p>
        <p>Business Insider is a trademark of Insider, Inc. Stripe, Apple Pay, Google Pay and Trustpilot are trademarks of their respective owners. Mention of a publication does not imply its endorsement of It Flew! products.</p>
      </div>
    </section>
  );
}
