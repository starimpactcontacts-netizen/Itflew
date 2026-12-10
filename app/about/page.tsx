import type { Metadata } from "next";
import Price from "@/components/Price";
import { AboutHero, AboutTimeline, type Chapter } from "@/components/AboutStory";
import Link from "next/link";
import { ITR } from "@/lib/products";
import { CONTACT_EMAIL, ORDERS_EMAIL, SUPPORT_EMAIL } from "@/lib/contact";

export const metadata: Metadata = {
  title: { absolute: "About It Flew! | Makers of Fly Thread Pro & Mini" },
  description:
    "It Flew! is a magic brand based in Stockholm, Sweden. We make Fly Thread Pro, the trick behind the viral telekinesis can prank, plus Fly Thread Mini and Fly Ring, so anyone can make things fly without learning magic. Contact, returns and support inside.",
  alternates: { canonical: "/about" },
  openGraph: {
    title: "About It Flew!",
    description: "A Stockholm, Sweden magic brand. We make tricks so anyone, even a total beginner, can make things fly.",
    url: "/about",
  },
};

const CHAPTERS: Chapter[] = [
  {
    id: "idea",
    label: "The Idea",
    img: { src: "/hero-v10-wide.webp", alt: "A can floating between a performer's gloved hands", w: 1198, h: 896 },
    body: [
      "Most magic asks you to learn sleights, practise for weeks and memorise routines. We wanted the opposite: a trick anyone can pull off the first time they try, even if they have never done magic in their life.",
      "It Flew! started in Stockholm, Sweden with one question. What if making something float was as easy as clipping on a pen?",
    ],
  },
  {
    id: "reel",
    label: "The Reel",
    img: { src: "/product/reel-jacket-v2.webp", alt: "The Fly Thread Mini reel clipped inside a jacket", w: 1792, h: 2390, pos: "50% 30%" },
    body: [
      "The answer was Fly Thread Mini. A small reel clips inside your jacket and feeds out a thread too fine to see. Attach it to a ring, a card or a bill, move your hand, and it rises.",
      "For the can from the telekinesis prank videos, we built Fly Thread Pro: a small rig with a motorised reel that pulls a can up into your hand.",
    ],
  },
  {
    id: "tutorial",
    label: "The Tutorial",
    img: { src: "/steps/fly-step-1-v2-white.webp", alt: "Illustrated step: clipping the reel inside a shirt", w: 896, h: 1200, pos: "50% 45%" },
    body: [
      "You do not have to be a magician. Every trick comes with step-by-step instructions that take you from opening the box to your first levitation.",
      "Clip the reel, attach the thread, and let it fly. That is the whole trick.",
    ],
  },
  {
    id: "reaction",
    label: "The Reaction",
    img: { src: "/videos/tutorial-poster.webp", alt: "A can on a table between two raised hands", w: 1080, h: 1080, pos: "50% 60%" },
    body: [
      "It is the trick behind the telekinesis videos that have pulled in millions of likes. But the best part is never the trick. It is the moment someone stares at the can moving on its own, then at you, and says it out loud: it flew.",
      "That moment is why we exist, so we made it our name.",
    ],
  },
  {
    id: "collection",
    label: "The Collection",
    img: { src: "/product/fly-ring-coin.webp", alt: "Fly Ring worn on a hand beside a coin", w: 1024, h: 1024 },
    body: [
      "Fly Thread Mini was the first. Fly Ring followed, putting the same impossible moment on your finger. Fly Thread Pro brought the can trick.",
      "Every piece is built around one promise: magic anyone can do, from the first try.",
    ],
  },
];

const VIRAL: { platform: "TikTok" | "Instagram"; handle: string; caption: string; stats: string; url: string }[] = [
  { platform: "TikTok", handle: "@nikolas.wild", caption: "Real Life Telekinesis Prank!", stats: "81.4M views · 8.5M likes", url: "https://www.tiktok.com/@nikolas.wild/video/7644920100667034902" },
  { platform: "TikTok", handle: "@nikolas.wild", caption: "They Thought Physics Was Broken", stats: "77.5M views · 7.8M likes", url: "https://www.tiktok.com/@nikolas.wild/video/7654544620155669782" },
  { platform: "Instagram", handle: "@nikolas.wild", caption: "Telekinesis prank", stats: "1M likes", url: "https://www.instagram.com/reel/DWeT_hLiDLD/" },
  { platform: "Instagram", handle: "@sr.shredded", caption: "The force is strong with this one", stats: "63K likes", url: "https://www.instagram.com/reel/Daek2BHOksY/" },
  { platform: "Instagram", handle: "@andrew.1ove", caption: "Power of Telekinesis", stats: "12K likes", url: "https://www.instagram.com/reel/DaREVPCRQ4g/" },
  { platform: "TikTok", handle: "@_george.henry_", caption: "Telekinesis at the airport", stats: "Watch on TikTok", url: "https://www.tiktok.com/@_george.henry_/video/7702918134549744910" },
];

const WHY: [string, string][] = [
  ["The tutorial comes with it", "You get the reel and you learn the trick. A video tutorial and four illustrated steps take you from opening the box to your first levitation."],
  ["Ships within 1–3 business days", "Every order ships within 1–3 business days with tracking and one flat shipping rate, however many reels you buy. You see your delivery dates before you enter any details."],
  ["14 days to change your mind", "Return unused reels within 14 days of delivery for a full refund of the item price. If one arrives damaged, we replace it free."],
  ["Checkout you can trust", "Payments run through Stripe with bank-level encryption. Apple Pay and all major cards are accepted, and we never see or store your card."],
  ["Real people answer", "Questions before or after you buy go to the It Flew! team, by chat on any page or by email. No bots, no ticket maze."],
  ["A few tricks, done properly", "We make three tricks and nothing else: Fly Thread Pro, Fly Thread Mini and Fly Ring. Every product page shows the exact item you receive and what it can and can't do."],
];

const DIRECT: [string, string, string][] = [
  ["What arrives", "The exact It Flew! product shown on this site", "Depends on the seller"],
  ["Learning the trick", "Video tutorial and step-by-step cards", "Often the reel alone"],
  ["Help when you're stuck", "The It Flew! team, by chat or email", "A marketplace help form"],
  ["Returns", "14 days, handled by us", "Varies by seller"],
];

export default function About() {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "AboutPage",
      name: "About It Flew!",
      url: "https://itflew.com/about",
      mainEntity: { "@id": "https://itflew.com/#organization", foundingDate: "2026" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "It Flew!", item: "https://itflew.com" },
        { "@type": "ListItem", position: 2, name: "About", item: "https://itflew.com/about" },
      ],
    },
  ];

  return (
    <main className="ab">
      <AboutHero />
      <AboutTimeline chapters={CHAPTERS} />

      <section className="av" id="viral">
        <p className="av-kicker">As seen going viral</p>
        <h2>The Trick The Internet Can&rsquo;t Stop Watching</h2>
        <div className="av-stats">
          <div><strong translate="no">17M+</strong><span>likes</span></div>
          <div><strong translate="no">158M+</strong><span>views</span></div>
        </div>
        <p className="av-lede">
          Telekinesis pranks are all over TikTok and Instagram: cans sliding across tables, cards rising out of hands, strangers losing their minds. This is the trick behind them, and It Flew! is the store built around it, with the reel, the tutorial and real people to help.
        </p>
        <ul className="av-list">
          {VIRAL.map((v) => (
            <li key={v.url}>
              <a href={v.url} target="_blank" rel="noopener noreferrer">
                <span className="av-pf">{v.platform}</span>
                <span className="av-cap">{v.caption}</span>
                <span className="av-meta">{v.handle} · {v.stats}</span>
                <span className="av-go" aria-hidden>↗</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="av-note">Videos by independent creators, linked to show the trick in action. Figures as shown on each platform in December 2026, across these six videos.</p>
        <Link href="/products/fly-thread" className="av-cta">Get the trick</Link>
      </section>

      <section className="bi">
        <p className="bi-kicker">Our team, as featured in</p>
        <a href="https://www.businessinsider.com/hollywood-trailers-tiktok-edits-teen-viral-cartel-2025-12" target="_blank" rel="noopener noreferrer" className="bi-logo" aria-label="Read the Business Insider article">
          <img src="/press/business-insider.webp" alt="Business Insider" width={3714} height={1280} />
        </a>
        <p className="bi-copy">
          It Flew! is built by the team behind Viral Cartel Inc., the company Business Insider covered for turning Hollywood trailers into viral TikTok edits. The same people who know what makes the internet stop scrolling are building itflew.com.
        </p>
        <a href="https://www.businessinsider.com/hollywood-trailers-tiktok-edits-teen-viral-cartel-2025-12" target="_blank" rel="noopener noreferrer" className="bi-link">Read the article</a>
      </section>

      <section className="ab-why">
        <h2>Why choose It Flew!</h2>
        <ul>
          {WHY.map(([t, d], i) => (
            <li key={t}>
              <span aria-hidden>{i + 1}</span>
              <div>
                <h3>{t}</h3>
                <p>{d}</p>
              </div>
            </li>
          ))}
        </ul>
      </section>

      <section className="ab-direct">
        <h2>Why buy direct</h2>
        <p className="ab-lede">Levitation gadgets are sold in a lot of places. Here is what you get when it comes from us.</p>
        <div className="ab-table" role="table" aria-label="Buying from It Flew! compared with a marketplace listing">
          <div role="row" className="ab-tr ab-th">
            <span role="columnheader" />
            <span role="columnheader">It Flew!</span>
            <span role="columnheader">Marketplace listing</span>
          </div>
          {DIRECT.map(([k, a, b]) => (
            <div role="row" className="ab-tr" key={k}>
              <span role="rowheader">{k}</span>
              <span role="cell">{a}</span>
              <span role="cell">{b}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="ab-community">
        <h2>Follow It Flew!</h2>
        <p>See the reel in action, new tricks and what people are making fly at @itflewmagic.</p>
        <a href="https://www.instagram.com/itflewmagic" target="_blank" rel="noopener noreferrer">Follow @itflewmagic</a>
      </section>

      <section className="ab-who">
        <h2>Who we are</h2>
        <dl>
          <div><dt>Company</dt><dd>It Flew!</dd></div>
          <div><dt>Founded</dt><dd>Summer 2026</dd></div>
          <div><dt>Launched</dt><dd>November 2026</dd></div>
          <div><dt>Based in</dt><dd>Stockholm, Sweden</dd></div>
          <div><dt>What we sell</dt><dd>Fly Thread Pro, Fly Thread Mini, Fly Ring</dd></div>
          <div><dt>Ships to</dt><dd>Worldwide, ships within 1–3 business days</dd></div>
          <div><dt>Support</dt><dd><a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a></dd></div>
          <div><dt>Orders &amp; returns</dt><dd><a href={`mailto:${ORDERS_EMAIL}`}>{ORDERS_EMAIL}</a></dd></div>
          <div><dt>Everything else</dt><dd><a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a></dd></div>
          <div><dt>Instagram</dt><dd><a href="https://www.instagram.com/itflewmagic" target="_blank" rel="noopener noreferrer">@itflewmagic</a></dd></div>
        </dl>
        <p>Returns and delivery are explained in full on our <Link href="/shipping-returns">Shipping &amp; Returns</Link> page, and the terms of every sale are in our <Link href="/terms">Terms of Sale</Link>.</p>
      </section>

      <section className="ab-end">
        <h2>Ready to make something fly?</h2>
        <Link href="/products/fly-thread" className="ab-buy">
          <span>Shop {ITR.name}</span>
          <Price slug={ITR.slug} />
        </Link>
        <p>
          Questions first? <Link href="/contact">Contact us</Link> or email <a href={`mailto:${SUPPORT_EMAIL}`}>{SUPPORT_EMAIL}</a>.
        </p>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </main>
  );
}
