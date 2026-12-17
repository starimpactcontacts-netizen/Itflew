import Reactions from "@/components/Reactions";
import type { Metadata } from "next";
import PdpGallery, { type Shot } from "@/components/PdpGallery";
import PdpBuy from "@/components/PdpBuy";
import Reviews from "@/components/Reviews";
import AlsoLike from "@/components/AlsoLike";
import { getReviews, ratingJsonLd } from "@/lib/reviews";
import MaxStory from "@/components/MaxStory";
import { MAX } from "@/lib/products";

export const metadata: Metadata = {
  title: { absolute: "Fly Thread Max – Premium Motorised Reel | It Flew!" },
  description: "Fly Thread Max by It Flew!: the top of the Fly Thread line. A pocket-size motorised reel, 6.5 × 5.3 × 2.5 cm, rechargeable over USB-C.",
  alternates: { canonical: "/products/fly-thread-max" },
  openGraph: {
    title: "Fly Thread Max – Premium Motorised Reel | It Flew!",
    description: "The top of the Fly Thread line.",
    url: "/products/fly-thread-max",
    images: [{ url: "/product/fly-thread-max-share.jpg", width: 1200, height: 1200, alt: "It Flew! Fly Thread Max motorised reel" }],
  },
};

// Measuring lines drawn over the photo (pixel coordinates of the 1024 × 1024 shot)
const SHOTS: Shot[] = [
  {
    src: "/product/fly-thread-max.webp",
    alt: "Fly Thread Max: matte black case with an on/off switch, USB-C port and a press button on top",
    w: 1024, h: 1024, bg: "#ffffff", fit: "cover" as const,
    dims: [
      { x1: 735, y1: 364, x2: 735, y2: 740, label: "6.5 cm", lx: 772, ly: 552, rot: 90 },
      { x1: 486, y1: 802, x2: 694, y2: 774, label: "5.3 cm", lx: 592, ly: 824, rot: -7.6 },
      { x1: 370, y1: 797, x2: 472, y2: 800, label: "2.5 cm", lx: 421, ly: 832 },
    ],
  },
  { src: "/product/fly-thread-max-arm.webp", alt: "Fly Thread Max strapped to a forearm with a black band, open hand above it", w: 1024, h: 1024, bg: "#ffffff", fit: "cover" as const },
  {
    src: "/product/fly-thread-max-sleeve.webp",
    alt: "Fly Thread Max strapped to the forearm under a shirt sleeve, hidden from view",
    w: 1024, h: 1024, bg: "#ffffff", fit: "cover" as const,
    callout: { cx: 765, cy: 578, r: 168, text: "Hide in your sleeve", tx: 540, ty: 312, line: [[390, 336], [668, 336], [700, 424]] },
  },
  {
    src: "/product/fly-thread-max-dial.webp",
    alt: "Fly Thread Max close up: the red speed dial on the front of the case",
    w: 1024, h: 1024, bg: "#ffffff", fit: "cover" as const,
    callout: { cx: 490, cy: 612, r: 140, text: "Stepless speed dial", tx: 805, ty: 872, line: [[545, 743], [598, 900], [990, 900]] },
  },
  {
    src: "/product/fly-thread-max-remote.webp",
    alt: "Fly Thread Max wireless remote close up, with its round lock button on the front",
    w: 1024, h: 1024, bg: "#ffffff", fit: "cover" as const,
    callout: { cx: 553, cy: 677, r: 66, text: "One-click lock to avoid\naccidental touches", tx: 248, ty: 880, line: [[528, 738], [502, 905], [22, 905]] },
  },
  { src: "/product/fly-thread-max-kit.webp", alt: "Fly Thread Max kit laid out: the reel, the wireless remote, two black straps and a white cloth", w: 1024, h: 1024, bg: "#ffffff", fit: "cover" as const },
  { src: "/product/fly-thread-max-spool.webp", alt: "Fly Thread Max with the side cover off, showing the metal spool of black thread taken out beside it", w: 1024, h: 1024, bg: "#ffffff", fit: "cover" as const },
];

export const revalidate = 300;

export default async function FlyThreadMaxPage() {
  const { reviews, summary } = await getReviews("fly-thread-max");
  return (
    <main className="pd">
      <meta property="og:type" content="product" />
      <meta property="product:brand" content="It Flew!" />
      <meta property="product:availability" content={MAX.soldOut ? (MAX.comingSoon ? "preorder" : "out of stock") : "in stock"} />
      <meta property="product:condition" content="new" />
      <meta property="product:price:amount" content={MAX.price.toFixed(2)} />
      <meta property="product:price:currency" content="USD" />
      <meta property="product:retailer_item_id" content="fly-thread-max" />
      <div className="pd-top">
        <PdpGallery shots={SHOTS} video={false} badge="" />
        <div className="pd-info">
          <PdpBuy
            slug="fly-thread-max"
            sub="The top of the line."
            offer={{ title: "Ready to perform", lead: "Charge it, switch it on, and you're set.", unit: "Fly Thread Max", per: 1 }}
            more=""
            rating={summary}
            wishKey="itflew-wish-max"
            tutorialAt="review"
          />
        </div>
      </div>
      <MaxStory rating={ratingJsonLd(reviews, summary)} />
      <Reactions product="fly-thread-max" />
      <Reviews reviews={reviews} summary={summary} />
      <AlsoLike current="fly-thread-max" />
    </main>
  );
}
