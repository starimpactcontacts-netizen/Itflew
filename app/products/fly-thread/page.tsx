import Reactions from "@/components/Reactions";
import type { Metadata } from "next";
import PdpGallery from "@/components/PdpGallery";
import PdpBuy from "@/components/PdpBuy";
import Reviews from "@/components/Reviews";
import AlsoLike from "@/components/AlsoLike";
import { getReviews, ratingJsonLd } from "@/lib/reviews";
import PdpStory from "@/components/PdpStory";
import { ITR } from "@/lib/products";

export const metadata: Metadata = {
  title: { absolute: "Fly Thread Mini – Invisible Thread Reel | It Flew!" },
  description: "Fly Thread Mini by It Flew! of Stockholm, Sweden: a pocket reel of invisible thread that makes rings, cards and bills float. Buy 1, get 2 reels. No magic skills needed. $19, tutorial included.",
  alternates: { canonical: "/products/fly-thread" },
  openGraph: {
    title: "Fly Thread Mini – Invisible Thread Reel | It Flew!",
    description: "A pocket reel of invisible thread that makes rings, cards and bills float. No magic skills needed.",
    url: "/products/fly-thread",
    images: [{ url: "/product/fly-thread-share.jpg", width: 1200, height: 1200, alt: "It Flew! Fly Thread Mini invisible thread reel" }],
  },
};


export const revalidate = 300;

export default async function ProductPage() {
  const { reviews, summary } = await getReviews("fly-thread");
  return (
    <main className="pd">
      {/* product tags read by Instagram / Facebook product linking */}
      <meta property="og:type" content="product" />
      <meta property="product:brand" content="It Flew!" />
      <meta property="product:availability" content={ITR.soldOut ? "out of stock" : "in stock"} />
      <meta property="product:condition" content="new" />
      <meta property="product:price:amount" content={ITR.price.toFixed(2)} />
      <meta property="product:price:currency" content="USD" />
      <meta property="product:retailer_item_id" content="levitation-pod" />
      <div className="pd-top">
        <PdpGallery />
        <div className="pd-info">
          <PdpBuy rating={summary} tutorialAt="full-tutorial" />
        </div>
      </div>
      <PdpStory rating={ratingJsonLd(reviews, summary)} />
      <Reactions product="fly-thread" />
      <Reviews reviews={reviews} summary={summary} />
      <AlsoLike current="fly-thread" />
    </main>
  );
}
