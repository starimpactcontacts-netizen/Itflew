import type { Metadata } from "next";
import PdpGallery from "@/components/PdpGallery";
import PdpBuy from "@/components/PdpBuy";
import Reviews from "@/components/Reviews";
import AlsoLike from "@/components/AlsoLike";
import { getReviews, ratingJsonLd } from "@/lib/reviews";
import RingStory from "@/components/RingStory";
import { RING } from "@/lib/products";

export const metadata: Metadata = {
  title: { absolute: "Fly Ring – Magnetic PK Ring | It Flew!" },
  description:
    "Fly Ring by It Flew!: a magnetic PK ring that looks like any band. Slide coins, spin pens and move keys with nothing touching. All 3 sizes in every order. $29, ships within 1–3 business days.",
  alternates: { canonical: "/products/fly-ring" },
  openGraph: {
    title: "Fly Ring – Magnetic PK Ring | It Flew!",
    description: "Looks like any ring. Moves things with nothing touching. All 3 sizes in every order.",
    url: "/products/fly-ring",
    images: [{ url: "/product/fly-ring-share.jpg", width: 1200, height: 1200, alt: "It Flew! Fly Ring magnetic PK ring" }],
  },
};

const SHOTS = [
  { src: "/product/fly-ring-1.webp", alt: "Fly Ring on a finger, a coin floating away from it", w: 896, h: 1200, bg: "#0a0908" },
  { src: "/product/fly-ring-2.webp", alt: "Fly Ring worn on the hand, a silver and black band", w: 896, h: 1200, bg: "#050505" },
];

export const revalidate = 300;

export default async function FlyRingPage() {
  const { reviews, summary } = await getReviews("fly-ring");
  return (
    <main className="pd">
      <meta property="og:type" content="product" />
      <meta property="product:brand" content="It Flew!" />
      <meta property="product:availability" content={RING.soldOut ? "out of stock" : "in stock"} />
      <meta property="product:condition" content="new" />
      <meta property="product:price:amount" content={RING.price.toFixed(2)} />
      <meta property="product:price:currency" content="USD" />
      <meta property="product:retailer_item_id" content="fly-ring" />
      <div className="pd-top">
        <PdpGallery shots={SHOTS} video={false} badge="All 3 sizes" />
        <div className="pd-info">
          <PdpBuy
            slug="fly-ring"
            sub="Looks like any ring. Moves things with nothing touching."
            offer={{ title: "All 3 sizes included", lead: "No guessing your size: every Fly Ring order comes with S, M and L.", unit: "rings", per: 3 }}
            more=" Slide a coin across the table, make a paper clip jump, spin a pen or swing a set of keys, all without touching them. Nobody sees a thing."
            rating={summary}
            tutorial={false}
            wishKey="itflew-wish-ring"
          />
        </div>
      </div>
      <RingStory rating={ratingJsonLd(reviews, summary)} />
      <Reviews reviews={reviews} summary={summary} />
      <AlsoLike current="fly-ring" />
    </main>
  );
}
