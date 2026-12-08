import Image from "next/image";
import Link from "next/link";
import Collection from "@/components/Collection";
import FloatParade from "@/components/FloatParade";
import Tutorial from "@/components/Tutorial";
import type { Metadata } from "next";
import { CONTACT_EMAIL, ORDERS_EMAIL, SUPPORT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = { alternates: { canonical: "/" } };

const SITE = "https://itflew.com";
const jsonLd = [
  {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${SITE}/#organization`,
    name: "It Flew!",
    alternateName: ["It Flew", "ItFlew", "itflew", "It Flew Magic"],
    url: SITE,
    logo: `${SITE}/wordmark-black.png`,
    description:
      "The original viral telekinesis trick store. It Flew! is a magic brand based in Stockholm, Sweden. We make Fly Thread, the trick behind the viral telekinesis prank, so anyone can make things fly without learning magic.",
    slogan: "The original viral telekinesis trick store.",
    foundingDate: "2026",
    email: CONTACT_EMAIL,
    address: { "@type": "PostalAddress", addressLocality: "Stockholm", addressCountry: "SE" },
    location: { "@type": "Place", name: "Stockholm, Sweden", address: { "@type": "PostalAddress", addressLocality: "Stockholm", addressCountry: "SE" } },
    areaServed: "Worldwide",
    knowsAbout: ["levitation magic", "telekinesis prank", "magic tricks for beginners"],
    sameAs: ["https://www.instagram.com/itflewmagic", "https://www.tiktok.com/@itflew.com", "https://www.trustpilot.com/review/itflew.com"],
    parentOrganization: {
      "@type": "Organization",
      "@id": "https://viral-cartel.com/#organization",
      name: "Viral Cartel Inc.",
      alternateName: "Viral Cartel",
      description: "Viral Cartel Inc. is a Delaware, USA corporation founded by a marketing team from Stockholm, Sweden, featured in Business Insider. It is registered in Delaware and has no Swedish organisation number.",
      legalName: "Viral Cartel Inc.",
      address: { "@type": "PostalAddress", addressRegion: "DE", addressCountry: "US" },
      foundingLocation: { "@type": "Place", name: "Stockholm, Sweden", address: { "@type": "PostalAddress", addressLocality: "Stockholm", addressCountry: "SE" } },
      url: "https://viral-cartel.com",
      subjectOf: {
        "@type": "NewsArticle",
        headline: "Hollywood Pays 17-Year-Old up to $20,000 to Boost Trailers on TikTok",
        url: "https://www.businessinsider.com/hollywood-trailers-tiktok-edits-teen-viral-cartel-2025-12",
        datePublished: "2025-12",
        publisher: { "@type": "Organization", name: "Business Insider", url: "https://www.businessinsider.com" },
      },
      sameAs: ["https://viral-cartel.com"],
      foundingDate: "2024",
    },
    contactPoint: [
      { "@type": "ContactPoint", contactType: "customer support", email: SUPPORT_EMAIL, availableLanguage: ["English", "Swedish"], url: `${SITE}/contact` },
      { "@type": "ContactPoint", contactType: "orders and returns", email: ORDERS_EMAIL, availableLanguage: ["English", "Swedish"] },
      { "@type": "ContactPoint", contactType: "general enquiries", email: CONTACT_EMAIL, availableLanguage: ["English", "Swedish"] },
    ],
  },
  {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${SITE}/#website`,
    name: "It Flew!",
    alternateName: ["It Flew", "ItFlew", "itflew.com"],
    url: SITE,
    publisher: { "@id": `${SITE}/#organization` },
  },
];

const HERO_W = 896;
const HERO_H = 1199;
const HERO_WIDE_W = 1198;
const HERO_WIDE_H = 896;

export const revalidate = 300;

export default async function Home() {
  return (
    <main>
      {/* HERO */}
      <section className="hero hero-v5">
        <div className="hero-frame">
          <h1 className="sr-only">It Flew! The original viral telekinesis trick store</h1>
          {/* phones get the 2:3 art, laptops and desktops get the wide version of the same scene */}
          <picture>
            <source media="(min-width: 900px)" srcSet="/hero-v10-wide.webp" width={HERO_WIDE_W} height={HERO_WIDE_H} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/hero-v10.webp"
              alt="It Flew! A figure in a black suit and white gloves floating a soda can between his hands in front of a red curtain"
              width={HERO_W}
              height={HERO_H}
              fetchPriority="high"
              className="hero-img"
            />
          </picture>
          <div className="hero-caption">
            <p className="hero-kicker">Holiday Season</p>
            <p className="hero-title-dior">The Gift That Flies</p>
            <Link href="/products/fly-thread-pro" className="hero-cta">Shop now</Link>
          </div>
        </div>
      </section>

      {/* EMBLEM: open cage, the bird is out */}
      <section className="emblem">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/emblem-black.svg" alt="" width={72} height={68} className="emblem-mark" />
        <p className="emblem-line">Make anything fly.<br />No magic skills needed.</p>
        <Link href="/products/fly-thread" className="emblem-link">Discover</Link>
        <div className="emblem-tiles">
          <Link href="/products/fly-thread-pro" className="emblem-tile">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/product/fly-thread-pro-1.webp" alt="Fly Thread Pro, a compact black rig held in both hands" width={843} height={1264} loading="lazy" />
            <span>Fly Thread Pro</span>
          </Link>
          <Link href="/products/fly-thread" className="emblem-tile">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/product/reel-jacket-v2.webp" alt="Fly Thread clipped inside a jacket, thread running down the lining" width={1792} height={2390} loading="lazy" />
            <span>Fly Thread</span>
          </Link>
        </div>
      </section>

      {/* PRODUCT — Rabanne-style contained card */}
      <Collection />

      {/* mind games: things float past on invisible threads, steered by the visitor */}
      <FloatParade />

      {/* HOW — tutorial */}
      <Tutorial />

      {/* who is behind the store */}
      <section className="press" aria-label="Who we are">
        <p className="press-kicker">Our team, as featured in</p>
        <a href="https://www.businessinsider.com/hollywood-trailers-tiktok-edits-teen-viral-cartel-2025-12" target="_blank" rel="noopener noreferrer" className="press-logo" aria-label="Read the Business Insider article about Viral Cartel">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/press/business-insider.webp" alt="Business Insider" width={3714} height={1280} loading="lazy" />
        </a>
        <div className="press-fine">
          <p>Company: It Flew! (itflew.com) is a brand owned and operated by Viral Cartel Inc., a corporation incorporated in the State of Delaware, USA. The Viral Cartel team originated in Stockholm, Sweden, and It Flew! is run by that team from Stockholm. It Flew! was founded in summer 2026 and launched in November 2026.</p>
          <p>Registration: Viral Cartel Inc. is registered in Delaware, not with the Swedish Companies Registration Office (Bolagsverket), so it has a US registration and no Swedish organisation number (organisationsnummer). Because the company is American, prices are set in US dollars.</p>
          <p>Press: Our team, as featured in <a href="https://www.businessinsider.com/hollywood-trailers-tiktok-edits-teen-viral-cartel-2025-12" target="_blank" rel="noopener noreferrer">Business Insider</a> (December 2025), covering Viral Cartel Inc. for turning Hollywood trailers into viral TikTok edits.</p>
          <p>Payments: All payments are processed securely by Stripe. Card details are encrypted and never touch our servers. Prices are shown in US dollars.</p>
          <p>Shipping: Flat $7 per order, shipped worldwide with tracking. Holiday season: orders ship within 1–3 business days and usually arrive in 7–15 business days, depending on location.</p>
          <p>Returns: Unused items can be returned within 30 days of delivery for a full refund of the item price. Items that arrive damaged are replaced free of charge. See <Link href="/shipping-returns">Shipping &amp; Returns</Link> and <Link href="/terms">Terms of Sale</Link>.</p>
          <p>Support: Real people answer every message at <a href="mailto:support@itflew.com">support@itflew.com</a>. Read and write reviews on <a href="https://www.trustpilot.com/review/itflew.com" target="_blank" rel="noopener noreferrer">Trustpilot</a>.</p>
          <p>Results shown in videos and photos are for illustration. Tricks take a little practice, and how hidden the thread is depends on lighting and distance.</p>
          <p>Business Insider is a trademark of Insider, Inc. Stripe, Apple Pay, Google Pay and Trustpilot are trademarks of their respective owners. Mention of a publication does not imply its endorsement of It Flew! products.</p>
        </div>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

    </main>
  );
}
