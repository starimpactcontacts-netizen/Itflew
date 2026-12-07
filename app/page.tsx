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
    email: CONTACT_EMAIL,
    address: { "@type": "PostalAddress", addressLocality: "Stockholm", addressCountry: "SE" },
    location: { "@type": "Place", name: "Stockholm, Sweden", address: { "@type": "PostalAddress", addressLocality: "Stockholm", addressCountry: "SE" } },
    areaServed: "Worldwide",
    knowsAbout: ["levitation magic", "telekinesis prank", "magic tricks for beginners"],
    sameAs: ["https://www.instagram.com/itflewmagic", "https://www.tiktok.com/@itflew.com"],
    parentOrganization: {
      "@type": "Organization",
      "@id": "https://viral-cartel.com/#organization",
      name: "Viral Cartel Inc.",
      alternateName: "Viral Cartel",
      description: "Viral Cartel Inc. is a marketing powerhouse from Stockholm, Sweden, featured in Business Insider.",
      address: { "@type": "PostalAddress", addressLocality: "Stockholm", addressCountry: "SE" },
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

export default function Home() {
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
        <div className="emblem-framed">
          <div className="emblem-frame" aria-hidden>
            <span className="ef-c ef-l"><i className="ef-h1" /><i className="ef-h2" /><i className="ef-v1" /><i className="ef-v2" /><svg className="ef-star" viewBox="0 0 24 24" aria-hidden><path d="M12 1 13.6 10.4 23 12 13.6 13.6 12 23 10.4 13.6 1 12 10.4 10.4Z" /><path d="M12 8.5 15.5 12 12 15.5 8.5 12Z" /></svg></span>
            <span className="ef-c ef-r"><i className="ef-h1" /><i className="ef-h2" /><i className="ef-v1" /><i className="ef-v2" /><svg className="ef-star" viewBox="0 0 24 24" aria-hidden><path d="M12 1 13.6 10.4 23 12 13.6 13.6 12 23 10.4 13.6 1 12 10.4 10.4Z" /><path d="M12 8.5 15.5 12 12 15.5 8.5 12Z" /></svg></span>
          </div>
          <img src="/emblem-black.svg" alt="" width={72} height={68} className="emblem-mark" />
          <p className="emblem-line">Make anything fly.<br />No magic skills needed.</p>
        </div>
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

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

    </main>
  );
}
