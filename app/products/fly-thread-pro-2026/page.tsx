import type { Metadata } from "next";
import PdpGallery, { type Shot } from "@/components/PdpGallery";
import PdpBuy from "@/components/PdpBuy";
import Reviews from "@/components/Reviews";
import AlsoLike from "@/components/AlsoLike";
import { getReviews, ratingJsonLd } from "@/lib/reviews";
import Pro26Story from "@/components/Pro26Story";
import { PRO26 } from "@/lib/products";

export const metadata: Metadata = {
  title: { absolute: "Fly Thread Pro 2026 – Telekinesis Thread Reel | It Flew!" },
  description: "Fly Thread Pro 2026 by It Flew!: a compact matte black thread reel with a metal guide and stopper.",
  alternates: { canonical: "/products/fly-thread-pro-2026" },
  openGraph: {
    title: "Fly Thread Pro 2026 – Telekinesis Thread Reel | It Flew!",
    description: "The new Fly Thread Pro.",
    url: "/products/fly-thread-pro-2026",
    images: [{ url: "/product/fly-thread-pro-2026-share.jpg", width: 1200, height: 1200, alt: "It Flew! Fly Thread Pro 2026 thread reel" }],
  },
};

const SHOTS: Shot[] = [
  { src: "/product/fly-thread-pro-2026.webp", alt: "Fly Thread Pro 2026: matte black reel with black thread through a metal guide and a metal stopper", w: 1024, h: 1024, bg: "#ffffff", fit: "cover" },
];

export const revalidate = 300;

export default async function FlyThreadPro2026Page() {
  const { reviews, summary } = await getReviews("fly-thread-pro-2026");
  return (
    <main className="pd">
      <meta property="og:type" content="product" />
      <meta property="product:brand" content="It Flew!" />
      <meta property="product:availability" content={PRO26.soldOut ? (PRO26.comingSoon ? "preorder" : "out of stock") : "in stock"} />
      <meta property="product:condition" content="new" />
      <meta property="product:price:amount" content={PRO26.price.toFixed(2)} />
      <meta property="product:price:currency" content="USD" />
      <meta property="product:retailer_item_id" content="fly-thread-pro-2026" />
      <div className="pd-top">
        <PdpGallery shots={SHOTS} video={false} badge="" />
        <div className="pd-info">
          <PdpBuy
            slug="fly-thread-pro-2026"
            sub="The new Pro."
            offer={{ title: "Ready to perform", lead: "Everything you need is in the box.", unit: "Fly Thread Pro 2026", per: 1 }}
            more=""
            rating={summary}
            wishKey="itflew-wish-pro26"
          />
        </div>
      </div>
      <Pro26Story rating={ratingJsonLd(reviews, summary)} />
      <Reviews reviews={reviews} summary={summary} />
      <AlsoLike current="fly-thread-pro-2026" />
    </main>
  );
}
