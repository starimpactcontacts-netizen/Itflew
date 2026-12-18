import Reactions from "./Reactions";
import MiniVsPro from "./MiniVsPro";
import type { ReactNode } from "react";
import Link from "next/link";
import { ShipPrice } from "./Price";
import TutorialVideo from "./TutorialVideo";
import GmCarousel from "./GmCarousel";
import { PRO } from "@/lib/products";
import { SHIP_COUNTRIES } from "@/lib/countries";

const STEPS = [
  ["Pick your can", "Use a light, empty soda can with a ring pull. A full or heavy can is too much for the reel to pull up."],
  ["Tie the thread", "Pull a little thread out of the reel and tie it to the ring pull with one tight knot. Trim the loose end."],
  ["Hide the reel", "Clamp the reel between your fingers, palm down, so it stays hidden. Hold the can in the same hand."],
  ["Drop the can", "Toss or let the can fall to the floor. The thread runs out of the reel as it falls, so it looks like you just dropped it."],
  ["Make it fly", "Press and hold the button. The motor winds the thread in and the can flies up into your hand. Let go of the button as soon as it lands, then drop it again."],
];

const SPECS = [
  ["What it does", "Floats a standard soda can up off the table and into your hand"],
  ["Look", "Compact matte black rig that hides in your palm"],
  ["Works with", "Standard soda cans"],
  ["Skill level", "Easy to learn with a little practice"],
  ["In the box", "1 Fly Thread Pro rig"],
];

const FAQ = [
  ["How is it different from Fly Thread Mini?", "Fly Thread Mini uses a fine invisible thread that's great for rings, bills and cards. Fly Thread Pro is built for the can trick: its motorised reel pulls a light, empty soda can up into your hand at the press of a button."],
  ["Is it hard to learn?", "No. Most people get it after a little practice in front of a mirror. Run through it a few times before you show anyone."],
  ["Can people see how it works?", "The rig is small and black and stays hidden in your hand, so close up and on camera nobody sees what's lifting the can."],
  ["How long does delivery take?", "We ship within 1–3 business days and delivery usually takes 7–15 business days, depending on where you are. Need it sooner? Express arrives in 3–5 business days. Shipping is one flat rate per order, shown in your currency before you pay."],
  ["What if it's not for me?", "Return it unused within 14 days of delivery for a refund of the item price. Just email support@itflew.com."],
];

const PROMISES: [ReactNode, string][] = [
  [<ShipPrice key="ship" />, "Tracked shipping"],
  ["14 days", "Returns"],
  ["Stripe", "Secure checkout"],
  ["Real people", "Support"],
];

export default function ProStory({ rating = {} }: { rating?: Record<string, unknown> }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: PRO.name,
      description: PRO.blurb,
      sku: PRO.slug,
      category: "Magic tricks",
      brand: { "@type": "Brand", name: "It Flew!" },
      image: ["https://itflew.com/product/fly-thread-pro-1.webp"],
      ...rating,
      offers: {
        "@type": "Offer",
        price: PRO.price.toFixed(2),
        priceCurrency: "USD",
        availability: PRO.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: "https://itflew.com/products/fly-thread-pro",
        seller: { "@id": "https://itflew.com/#organization" },
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: "7.00", currency: "USD" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: [...SHIP_COUNTRIES] },
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: [...SHIP_COUNTRIES],
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 14,
          returnMethod: "https://schema.org/ReturnByMail",
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "It Flew!", item: "https://itflew.com" },
        { "@type": "ListItem", position: 2, name: "Fly Thread Pro", item: "https://itflew.com/products/fly-thread-pro" },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
    },
  ];

  return (
    <>
      <ul className="ps-promise">
        {PROMISES.map(([big, label]) => (
          <li key={label}>
            <strong>{big}</strong>
            <span>{label}</span>
          </li>
        ))}
      </ul>

      <Reactions product="fly-thread-pro" />

      <section id="tutorial" className="ps-tut ring-how gm-tut">
        <div className="mx-review-head">
          <p className="mx-review-eyebrow">Tutorial</p>
          <h2 className="mx-review-title">Make the can fly</h2>
        </div>
        <GmCarousel
          start={1}
          ratio="1 / 1"
          slides={[
            { media: <img src="/product/fly-thread-pro-hand-w.webp" alt="Fly Thread Pro in an open palm, and the same hand from the back with nothing showing" loading="lazy" />, text: "Small enough to sit in an open palm. Turn the hand over and nothing shows." },
            { media: <TutorialVideo src="/videos/pro-tutorial-web.mp4" poster="/videos/pro-tutorial-poster.webp" label="Fly Thread Pro tutorial: a can floats up into the hand"
          captions={[
            { from: 0, text: "Use a light, empty can with a ring pull." },
            { from: 4.5, text: "Tie the thread to the ring pull with a knot." },
            { from: 10.5, text: "Hide the reel between your fingers, palm down." },
            { from: 15, text: "Drop the can. The thread runs out as it falls." },
            { from: 20, text: "Press the button and the can flies into your hand. Let go of the button once it lands." },
          ]}
        />, text: "The whole trick in about half a minute: tie the thread on, hide the reel, drop the can and press the button. Every step is written out below." },
            { media: <img src="/product/fly-thread-pro-hero.webp" alt="Fly Thread Pro: thread spool and motor on its base, with the trigger button at the front" loading="lazy" />, text: "Thread spool, motor and trigger button, all on one small black base." },
          ]}
        />
        <ol className="ring-steps">
          {STEPS.map(([t, d], i) => (
            <li key={t}>
              <h3>{i + 1}. {t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <MiniVsPro current="fly-thread-pro" />

      <section className="ps-sec">
        <h2 className="ps-h2">Small enough to hide.</h2>
        <dl className="ps-specs">
          {SPECS.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="ps-sec" id="faq">
        <h2 className="ps-h2">Before you buy</h2>
        <div className="ps-faq">
          {FAQ.map(([q, a], i) => (
            <details key={q}>
              <summary>{q}<i aria-hidden /></summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
        <p className="ps-help">
          Still unsure? <Link href="/contact">Write to us</Link> at support@itflew.com.
        </p>
      </section>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
    </>
  );
}
