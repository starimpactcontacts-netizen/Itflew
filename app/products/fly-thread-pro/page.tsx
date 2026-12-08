import type { Metadata } from "next";
import PdpGallery from "@/components/PdpGallery";
import PdpBuy from "@/components/PdpBuy";
import Reviews from "@/components/Reviews";
import AlsoLike from "@/components/AlsoLike";
import { getReviews, ratingJsonLd } from "@/lib/reviews";
import ProStory from "@/components/ProStory";
import { PRO } from "@/lib/products";

export const metadata: Metadata = {
  title: { absolute: "Fly Thread Pro – Telekinesis Can Trick | It Flew!" },
  description:
    "Fly Thread Pro by It Flew!: a compact rig that hides in your hand and floats a soda can up off the table into your palm. No thread snapping mid-trick. $49.",
  alternates: { canonical: "/products/fly-thread-pro" },
  openGraph: {
    title: "Fly Thread Pro – Telekinesis Can Trick | It Flew!",
    description: "Float a soda can up into your hand. No thread snapping mid-trick.",
    url: "/products/fly-thread-pro",
    images: [{ url: "/product/fly-thread-pro-share.jpg", width: 1200, height: 1200, alt: "It Flew! Fly Thread Pro telekinesis can rig" }],
  },
};

const SHOTS = [
  { src: "/product/fly-thread-pro-angle.webp", alt: "Fly Thread Pro from the side: thread spool, motor housing and button on a black base", w: 1024, h: 1024, bg: "#ffffff", fit: "cover" as const },
  { src: "/product/fly-thread-pro-hand.webp", alt: "Fly Thread Pro in an open palm, and the same hand from the back with nothing showing", w: 1024, h: 1024, bg: "#f4f5f4", fit: "cover" as const },
  { src: "/product/fly-thread-pro-hero.webp", alt: "Fly Thread Pro: black thread spool and motor on its base, with the trigger button at the front", w: 1024, h: 1024, bg: "#ffffff", fit: "cover" as const },
  { src: "/product/fly-thread-pro-1.webp", alt: "Fly Thread Pro, a compact black rig held in both hands", w: 843, h: 1264, bg: "#000000", fit: "cover" as const },
  { src: "/product/fly-thread-pro-top.webp", alt: "Fly Thread Pro from above: spool of black thread beside the motor on its base", w: 1024, h: 1024, bg: "#ffffff", fit: "cover" as const },
];

export const revalidate = 300;

export default async function FlyThreadProPage() {
  const { reviews, summary } = await getReviews("fly-thread-pro");
  return (
    <main className="pd">
      <meta property="og:type" content="product" />
      <meta property="product:brand" content="It Flew!" />
      <meta property="product:availability" content={PRO.soldOut ? "out of stock" : "in stock"} />
      <meta property="product:condition" content="new" />
      <meta property="product:price:amount" content={PRO.price.toFixed(2)} />
      <meta property="product:price:currency" content="USD" />
      <meta property="product:retailer_item_id" content="fly-thread-pro" />
      <div className="pd-top">
        <PdpGallery shots={SHOTS} video={false} badge="" />
        <div className="pd-info">
          <PdpBuy
            slug="fly-thread-pro"
            sub="Make the can fly. No thread snapping mid-trick."
            offer={{ title: "Ready to perform", lead: "Everything you need is in the box.", unit: "Fly Thread Pro", per: 1 }}
            more=" Set a can on the table, hold your hand above it and watch it rise into your palm. Do it again and again, without reloading thread."
            rating={summary}
            tutorial={false}
            wishKey="itflew-wish-pro"
          />
        </div>
      </div>
      <ProStory rating={ratingJsonLd(reviews, summary)} />
      <Reviews reviews={reviews} summary={summary} />
      <AlsoLike current="fly-thread-pro" />
    </main>
  );
}
