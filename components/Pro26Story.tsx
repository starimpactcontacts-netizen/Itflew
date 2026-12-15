import type { ReactNode } from "react";
import Link from "next/link";
import { ShipPrice } from "./Price";
import { PRO26 } from "@/lib/products";
import { SHIP_COUNTRIES } from "@/lib/countries";

const SPECS = [
  ["Look", "Compact matte black case"],
  ["Thread", "Black thread through a metal guide, with a metal stopper on the end"],
  ["In the box", "1 Fly Thread Pro 2026"],
];

const FAQ = [
    ["How long does delivery take?", "We ship within 1–3 business days and delivery usually takes 7–15 business days, depending on where you are. Need it sooner? Express arrives in 3–5 business days. Shipping is one flat rate per order, shown in your currency before you pay."],
  ["What if it's not for me?", "Return it unused within 14 days for a full refund. Just email support@itflew.com."],
];

const PROMISES: [ReactNode, string][] = [
  [<ShipPrice key="ship" />, "Tracked shipping"],
  ["14 days", "Returns"],
  ["Stripe", "Secure checkout"],
  ["Real people", "Support"],
];

export default function Pro26Story({ rating = {} }: { rating?: Record<string, unknown> }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: PRO26.name,
      description: PRO26.blurb,
      sku: PRO26.slug,
      category: "Magic tricks",
      brand: { "@type": "Brand", name: "It Flew!" },
      image: ["https://itflew.com/product/fly-thread-pro-2026.webp"],
      ...rating,
      offers: {
        "@type": "Offer",
        price: PRO26.price.toFixed(2),
        priceCurrency: "USD",
        availability: PRO26.soldOut ? (PRO26.comingSoon ? "https://schema.org/PreOrder" : "https://schema.org/OutOfStock") : "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: "https://itflew.com/products/fly-thread-pro-2026",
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
        { "@type": "ListItem", position: 2, name: "Fly Thread Pro 2026", item: "https://itflew.com/products/fly-thread-pro-2026" },
      ],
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

      <section className="ps-sec">
        <h2 className="ps-h2">Built to hide.</h2>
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
            <details key={q} open={i === 0}>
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
