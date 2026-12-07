import type { Metadata } from "next";
import PdpGallery from "@/components/PdpGallery";
import PdpBuy from "@/components/PdpBuy";
import Reviews from "@/components/Reviews";
import AlsoLike from "@/components/AlsoLike";
import { getReviews, ratingJsonLd } from "@/lib/reviews";
import PdpStory from "@/components/PdpStory";
import { ITR } from "@/lib/products";

export const metadata: Metadata = {
  title: { absolute: "Fly Thread – Telekinesis Trick | It Flew!" },
  description: "Fly Thread by It Flew! of Stockholm, Sweden: the trick behind the viral telekinesis prank. Clip it to your jacket, attach the can, let it fly. No magic skills needed. $19, tutorial included.",
  alternates: { canonical: "/products/fly-thread" },
  openGraph: {
    title: "Fly Thread – Telekinesis Trick | It Flew!",
    description: "The trick behind the viral telekinesis prank. Clip it on, attach the can, let it fly. No magic skills needed.",
    url: "/products/fly-thread",
    images: [{ url: "/product/fly-thread-share.jpg", width: 1200, height: 1200, alt: "It Flew! Fly Thread telekinesis trick" }],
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
          <PdpBuy rating={summary} />
        </div>
      </div>
      <PdpStory rating={ratingJsonLd(reviews, summary)} />
      <Reviews reviews={reviews} summary={summary} />
      <AlsoLike current="fly-thread" />
    </main>
  );
}
