import type { Metadata } from "next";
import PdpGallery, { type Shot } from "@/components/PdpGallery";
import PdpBuy from "@/components/PdpBuy";
import Reviews from "@/components/Reviews";
import AlsoLike from "@/components/AlsoLike";
import { getReviews, ratingJsonLd } from "@/lib/reviews";
import Pro2Story from "@/components/Pro2Story";
import { PRO2 } from "@/lib/products";

export const metadata: Metadata = {
  title: { absolute: "Fly Thread Pro 2 – Telekinesis Thread Reel | It Flew!" },
  description: "Fly Thread Pro 2 by It Flew!: a compact matte black thread reel with a metal guide and stopper.",
  alternates: { canonical: "/products/fly-thread-pro-2" },
  openGraph: {
    title: "Fly Thread Pro 2 – Telekinesis Thread Reel | It Flew!",
    description: "The new Fly Thread Pro.",
    url: "/products/fly-thread-pro-2",
    images: [{ url: "/product/fly-thread-pro-2-share.jpg", width: 1200, height: 1200, alt: "It Flew! Fly Thread Pro 2 thread reel" }],
  },
};

const SHOTS: Shot[] = [
  { src: "/product/fly-thread-pro-2.webp", alt: "Fly Thread Pro 2: matte black reel with black thread through a metal guide and a metal stopper", w: 1024, h: 1024, bg: "#ffffff", fit: "cover" },
];

export const revalidate = 300;

export default async function FlyThreadPro2Page() {
  const { reviews, summary } = await getReviews("fly-thread-pro-2");
  return (
    <main className="pd">
      <meta property="og:type" content="product" />
      <meta property="product:brand" content="It Flew!" />
      <meta property="product:availability" content={PRO2.soldOut ? (PRO2.comingSoon ? "preorder" : "out of stock") : "in stock"} />
      <meta property="product:condition" content="new" />
      <meta property="product:price:amount" content={PRO2.price.toFixed(2)} />
      <meta property="product:price:currency" content="USD" />
      <meta property="product:retailer_item_id" content="fly-thread-pro-2" />
      <div className="pd-top">
        <PdpGallery shots={SHOTS} video={false} badge="" />
        <div className="pd-info">
          <PdpBuy
            slug="fly-thread-pro-2"
            sub="The new Pro."
            offer={{ title: "Ready to perform", lead: "Everything you need is in the box.", unit: "Fly Thread Pro 2", per: 1 }}
            more=""
            rating={summary}
            wishKey="itflew-wish-pro2"
          />
        </div>
      </div>
      <Pro2Story rating={ratingJsonLd(reviews, summary)} />
      <Reviews reviews={reviews} summary={summary} />
      <AlsoLike current="fly-thread-pro-2" />
    </main>
  );
}
