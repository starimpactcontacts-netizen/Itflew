import type { ReactNode } from "react";
import Link from "next/link";
import { ShipPrice } from "./Price";
import { RING } from "@/lib/products";
import { SHIP_COUNTRIES } from "@/lib/countries";

const STEPS = [
  ["Wear it", "Slip the ring on like any other band. It looks like a regular silver and black ring."],
  ["Set it up", "Lay a coin, a paper clip or a pen on the table, or hold your keys on a ring."],
  ["Move it", "Pass your hand close by. The hidden magnet pulls, spins and slides it with nothing touching."],
];

const SPECS = [
  ["Sizes", "S, M and L in every order (inner diameter 18, 19 and 20 mm, roughly US 8, 9 and 10)"],
  ["Material", "Stainless steel band with a rare-earth magnet inside"],
  ["Look", "Silver with a black inlay, like any everyday ring"],
  ["Weight", "Light, about 18 g per ring"],
  ["Works with", "Steel coins, paper clips, keys, pens with a steel clip, compass needles"],
  ["In the box", "3 Fly Rings, one in each size"],
];

const FAQ = [
  ["Which size do I need?", "You don't have to guess. Every order comes with all three sizes, S, M and L, so it fits most fingers. Wear it on the finger it fits best."],
  ["What can it move?", "Anything with steel or iron in it: most coins, paper clips, keys, pens with a steel clip, and a compass needle. It won't move aluminium cans, plastic or paper on its own."],
  ["Can people tell it's magnetic?", "No. It looks like a plain silver and black band. The magnet is inside, so nobody sees anything."],
  ["How do I look after it?", "The magnet inside is strong but brittle, so avoid dropping it on hard floors and keep it away from cards, phones and pacemakers. Take it off for sports and store it in its box."],
  ["How long does delivery take?", "We ship within 1–3 business days and delivery usually takes 7–15 business days, depending on where you are. Need it sooner? Express arrives in 3–5 business days. Shipping is one flat rate per order, shown in your currency before you pay."],
  ["What if it's not for me?", "Return unused rings within 14 days of delivery for a refund of the item price. Just email support@itflew.com."],
];

const PROMISES: [ReactNode, string][] = [
  [<ShipPrice key="ship" />, "Tracked shipping"],
  ["14 days", "Returns"],
  ["Stripe", "Secure checkout"],
  ["Real people", "Support"],
];

export default function RingStory({ rating = {} }: { rating?: Record<string, unknown> }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: RING.name,
      description: RING.blurb,
      sku: RING.slug,
      category: "Magic tricks",
      brand: { "@type": "Brand", name: "It Flew!" },
      image: ["https://itflew.com/product/fly-ring-1.webp", "https://itflew.com/product/fly-ring-2.webp"],
      ...rating,
      offers: {
        "@type": "Offer",
        price: RING.price.toFixed(2),
        priceCurrency: "USD",
        availability: RING.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: "https://itflew.com/products/fly-ring",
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
        { "@type": "ListItem", position: 2, name: "Fly Ring", item: "https://itflew.com/products/fly-ring" },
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

      <section className="ps-tut ring-how">
        <h2 className="ps-h2">Move it with your mind</h2>
        <p className="ps-lede">Three steps. No sleight of hand, no practice, nothing to set up.</p>
        <ol className="ring-steps">
          {STEPS.map(([t, d], i) => (
            <li key={t}>
              <h3>{i + 1}. {t}</h3>
              <p>{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="ps-sec">
        <h2 className="ps-h2">Looks like any ring.</h2>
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
