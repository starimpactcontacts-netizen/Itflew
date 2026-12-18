import Reactions from "./Reactions";
import LineCompare from "./LineCompare";
import GmCarousel from "./GmCarousel";
import type { ReactNode } from "react";
import Link from "next/link";
import { ShipPrice } from "./Price";
import { MAX } from "@/lib/products";
import { SHIP_COUNTRIES } from "@/lib/countries";

const SPECS = [
  ["Size", "6.5 × 5.3 × 2.5 cm"],
  ["Charging", "Rechargeable over USB-C"],
  ["Controls", "On/off switch on the side, press button on top"],
  ["Remote", "Wireless remote with a safety lock, small enough for the coin pocket of your jeans. Runs on a CR2032 coin battery"],
  ["Sound", "Almost silent when it reels in"],
  ["Look", "Matte black case"],
  ["In the box", "1 Fly Thread Max"],
];

const FAQ = [
  ["How is it different from Fly Thread Pro?", "Fly Thread Max is the top of the line: a pocket-size motorised reel in a matte black case that charges over USB-C, with an on/off switch and a press button on top."],
  ["How long does delivery take?", "We ship within 1–3 business days and delivery usually takes 7–15 business days, depending on where you are. Need it sooner? Express arrives in 3–5 business days. Shipping is one flat rate per order, shown in your currency before you pay."],
  ["What if it's not for me?", "Return it unused within 14 days of delivery for a refund of the item price. Just email support@itflew.com."],
];

const PROMISES: [ReactNode, string][] = [
  [<ShipPrice key="ship" />, "Tracked shipping"],
  ["14 days", "Returns"],
  ["Stripe", "Secure checkout"],
  ["Real people", "Support"],
];

export default function MaxStory({ rating = {} }: { rating?: Record<string, unknown> }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: MAX.name,
      description: MAX.blurb,
      sku: MAX.slug,
      category: "Magic tricks",
      brand: { "@type": "Brand", name: "It Flew!" },
      image: ["https://itflew.com/product/fly-thread-max.webp"],
      ...rating,
      offers: {
        "@type": "Offer",
        price: MAX.price.toFixed(2),
        priceCurrency: "USD",
        availability: MAX.soldOut ? (MAX.comingSoon ? "https://schema.org/PreOrder" : "https://schema.org/OutOfStock") : "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: "https://itflew.com/products/fly-thread-max",
        seller: { "@id": "https://itflew.com/#organization" },
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: "7.00", currency: "USD" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: [...SHIP_COUNTRIES] },
        },
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "It Flew!", item: "https://itflew.com" },
        { "@type": "ListItem", position: 2, name: "Fly Thread Max", item: "https://itflew.com/products/fly-thread-max" },
      ],
    },
  ];

  return (
    <>
      <section className="mx-review" id="review">
        <div className="mx-review-head">
          <p className="mx-review-eyebrow">Put to the test</p>
          <h2 className="mx-review-title">Tested on camera</h2>
        </div>
        <GmCarousel
          start={1}
          slides={[
            { media: <img src="/product/fly-thread-max-arm.webp" alt="Fly Thread Max strapped to a forearm with a black band" loading="lazy" />, text: "Strap the reel to your forearm with the black band. It sits flat against the arm, ready to go under a sleeve." },
            { media: <video src="/videos/max-review.mp4" poster="/videos/max-review-poster.webp" controls playsInline preload="metadata" aria-label="Fly Thread Max tested on camera: a book and a mug moved across a table" />, text: "Watch Fly Thread Max tested on camera. A paperback slides across the coffee table, a ceramic mug creeps along after it and a sheet of paper flies across the room into the hand. Filmed by an independent channel, in Spanish." },
            { media: <img src="/product/fly-thread-max-sleeve.webp" alt="Fly Thread Max hidden under a shirt sleeve" loading="lazy" />, text: "Pull a long sleeve over it and it is out of sight. The remote stays in your pocket." },
          ]}
        />
      </section>

      <ul className="ps-promise">
        {PROMISES.map(([big, label]) => (
          <li key={label}>
            <strong>{big}</strong>
            <span>{label}</span>
          </li>
        ))}
      </ul>

      <Reactions product="fly-thread-max" />

      <LineCompare />

      <section className="ps-sec">
        <h2 className="ps-h2">Fits in your pocket.</h2>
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
