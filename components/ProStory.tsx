import Link from "next/link";
import { PRO } from "@/lib/products";
import { SHIP_COUNTRIES } from "@/lib/countries";

const STEPS = [
  ["Set it up", "Place a soda can on the table and keep the rig hidden in your hand."],
  ["Hover", "Hold your open hand above the can, like you're pulling it with your mind."],
  ["Make it fly", "The can lifts off the table and rises up into your palm. Reset and do it again."],
];

const SPECS = [
  ["What it does", "Floats a standard soda can up off the table and into your hand"],
  ["Look", "Compact matte black rig that hides in your palm"],
  ["Works with", "Standard soda cans"],
  ["Skill level", "Easy to learn with a little practice"],
  ["In the box", "1 Fly Thread Pro rig"],
];

const FAQ = [
  ["How is it different from Fly Thread?", "Fly Thread uses a fine invisible thread that's great for rings, bills and cards. Fly Thread Pro is built for the can trick: it lifts a full soda can without the thread snapping halfway through."],
  ["Is it hard to learn?", "No. Most people get it after a little practice in front of a mirror. Run through it a few times before you show anyone."],
  ["Can people see how it works?", "The rig is small and black and stays hidden in your hand, so close up and on camera nobody sees what's lifting the can."],
  ["How long does delivery take?", "We ship within 1–3 business days and delivery usually takes 7–15 business days, depending on where you are. Shipping is a flat $7 per order."],
  ["What if it's not for me?", "Return it unused within 30 days for a full refund. Just email support@itflew.com."],
];

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><path d={d} /></svg>
);

const PROMISES = [
  ["M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z", "Tracked shipping", "Flat $7 per order"],
  ["M4 12a8 8 0 1 0 3-6.2M4 4v4h4", "30-day returns", "Full refund, no fuss"],
  ["M6 10V7a6 6 0 0 1 12 0v3M5 10h14v11H5zM12 14v3", "Secure checkout", "Encrypted by Stripe"],
  ["M4 5h16v11H9l-5 4zM8 9h8M8 12h5", "Real support", "Humans, not bots"],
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
          merchantReturnDays: 30,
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
        {PROMISES.map(([d, t, s]) => (
          <li key={t}>
            <Icon d={d} />
            <strong>{t}</strong>
            <span>{s}</span>
          </li>
        ))}
      </ul>

      <section className="ps-tut ring-how">
        <h2 className="ps-h2">Make the can fly</h2>
        <p className="ps-lede">Three steps. A little practice, then it's yours.</p>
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
