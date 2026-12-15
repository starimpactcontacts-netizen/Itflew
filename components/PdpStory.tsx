import type { ReactNode } from "react";
import Link from "next/link";
import { ShipPrice } from "./Price";
import { StepImage } from "./StepCard";
import { ITR } from "@/lib/products";
import { SHIP_COUNTRIES } from "@/lib/countries";

const STEPS = [
  ["Clip", "Clip the reel inside your shirt, where no one will see it."],
  ["Draw", "Pinch the bead and draw the invisible thread out to arm's length."],
  ["Hook", "Clip the thread's attacher onto a card as you set it down. Bills and rings work too."],
  ["Set", "Step back with open hands, keeping the thread gently taut."],
  ["Lift", "Raise your hands slowly and the card flies to you. Let go and the reel winds the thread away."],
];

const SPECS = [
  ["Size", "6.5 cm / 2.56 in reel"],
  ["Thread", "Ultra-fine, invisible on camera and up close"],
  ["Retraction", "Smooth and quiet, winds back into the reel"],
  ["Wear", "Clips inside a collar, jacket or pocket"],
  ["Best with", "Light objects: rings, bills, cards, straws, paper"],
  ["Not for", "Cans. For the can trick, get Fly Thread Pro"],
  ["Level", "Beginner friendly. Looks smooth after 10–15 minutes of practice"],
  ["In the box", "3 × Fly Thread Mini reels"],
];

const FAQ = [
  ["Is it really invisible?", "Yes. The thread is ultra-fine, so on camera and from a few feet away it simply disappears."],
  ["I've never done magic. Can I do this?", "It's made for you. Clip it on, draw the thread, hook your object and lift. Most people land their first levitation within minutes using the steps above."],
  ["What can I make fly?", "Light everyday things: a ring, a card, a bill, a straw, a strip of paper. Lift it, float it, make it dance, then let the thread wind back so there's nothing left to find. The thread is ultra-fine so it stays invisible, which means it's made for light objects. It isn't strong enough to pull a can, even an empty one: that's what Fly Thread Pro is for."],
  ["How do I get the best results?", "Give it 10–15 minutes of practice in front of a mirror and you'll look like a pro. Perform against a busy or dark background and avoid bright light directly behind you, and the thread disappears completely."],
  ["What if the thread snaps?", "It happens to every invisible thread now and then, even for professionals. Just draw out a fresh length from the reel, tie it off and you're ready again in under a minute. Message us anytime and we'll walk you through it."],
  ["How long does delivery take?", "We ship within 1–3 business days and delivery usually takes 7–15 business days, depending on where you are. Need it sooner? Express arrives in 3–5 business days. You get a tracking link as soon as it ships. Your exact dates show in the bag before you enter any details. Shipping is one flat rate per order, shown in your currency before you pay."],
  ["What if it's not for me?", "Return unused reels within 14 days for a full refund. No forms, just email support@itflew.com."],
  ["Can it do the can trick from the viral videos?", "No. Fly Thread Mini is for light objects like rings, cards and bills. The can that flies up into your hand is done with Fly Thread Pro, which has a motorised reel built for it."],
  ["Mini or Pro?", "Mini is a pocket reel for close-up levitation of light objects, and you get 3 reels for the price of one. Pro is the rig for the can trick. If you want to make a can fly, get Pro."],
  ["Who is behind It Flew!?", "It Flew! is a small magic brand based in Stockholm, Sweden. We make Fly Thread Mini, Fly Thread Pro and Fly Ring, and we answer every message ourselves. Reach us at support@itflew.com, orders@itflew.com or contact@itflew.com, or use the chat on any page."],
  ["Is checkout secure?", "Payments are processed by Stripe with bank-level encryption. We never see or store your card details. Apple Pay and all major cards are accepted."],
];

const SHIP_TO = [...SHIP_COUNTRIES];

const PROMISES: [ReactNode, string][] = [
  [<ShipPrice key="ship" />, "Tracked shipping"],
  ["14 days", "Returns"],
  ["Stripe", "Secure checkout"],
  ["Real people", "Support"],
];

export default function PdpStory({ rating = {} }: { rating?: Record<string, unknown> }) {
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      name: ITR.name,
      description: ITR.blurb,
      sku: "fly-thread",
      category: "Magic tricks",
      brand: { "@type": "Brand", name: "It Flew!", sameAs: ["https://www.instagram.com/itflewmagic", "https://www.tiktok.com/@itflew.com"] },
      image: ["https://itflew.com/product/reel-angle-v2.webp", "https://itflew.com/product/reel-front-v2.webp", "https://itflew.com/product/reel-jacket-v2.webp"],
      ...rating,
      offers: {
        "@type": "Offer",
        price: ITR.price.toFixed(2),
        priceCurrency: "USD",
        availability: ITR.soldOut ? "https://schema.org/OutOfStock" : "https://schema.org/InStock",
        itemCondition: "https://schema.org/NewCondition",
        url: "https://itflew.com/products/fly-thread",
        seller: { "@id": "https://itflew.com/#organization" },
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: "7.00", currency: "USD" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: SHIP_TO },
          deliveryTime: {
            "@type": "ShippingDeliveryTime",
            handlingTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 2, unitCode: "DAY" },
            transitTime: { "@type": "QuantitativeValue", minValue: 1, maxValue: 3, unitCode: "DAY" },
          },
        },
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: SHIP_TO,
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
        { "@type": "ListItem", position: 2, name: "Fly Thread Mini", item: "https://itflew.com/products/fly-thread" },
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

      <section id="tutorial" className="ps-tut">
        <h2 className="ps-h2">Learn it in a minute</h2>
        <ol className="ps-steps">
          {STEPS.map(([t, d], i) => (
            <li key={t}>
              <div className="ps-step-img"><StepImage i={i + 2} white /></div>
              <div className="ps-step-copy">
                <h3>{i + 1}. {t}</h3>
                <p>{d}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="ps-sec ps-full" id="full-tutorial">
        <h2 className="ps-h2">The full tutorial</h2>
        <p className="ps-full-sub">Every step, start to finish, plus a showcase of what you can do with it. 3 min 39 s.</p>
        <video className="ps-full-video" controls playsInline preload="none" poster="/videos/mini-full-tutorial-poster.webp" aria-label="Fly Thread Mini full tutorial and showcase">
          <source src="/videos/mini-full-tutorial.mp4" type="video/mp4" />
        </video>
      </section>

      <section className="ps-sec">
        <h2 className="ps-h2">Small reel. Big moments.</h2>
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
