import Image from "next/image";

// Illustrated step cards (public/steps). Shown at original quality.
const CARDS = [
  { src: "/steps/itflew-scream-cream.webp", w: 896, h: 1200, alt: "Comic panel: a stunned woman shouts IT FLEW!" },
  { src: "/steps/setup-v2-cream.webp", w: 928, h: 1126, alt: "It Flew! — how Fly Thread works: clip the reel at your collar, draw the thread, make a can fly" },
  { src: "/steps/fly-step-1-v2-cream.webp", w: 896, h: 1200, alt: "Step 1: clip the reel inside your shirt" },
  { src: "/steps/fly-step-2-v2-cream.webp", w: 896, h: 1200, alt: "Step 2: pinch the bead and draw the invisible thread out" },
  { src: "/steps/fly-step-3-v2-cream.webp", w: 896, h: 1200, alt: "Step 3: clip the thread's attacher onto the can's tab" },
  { src: "/steps/fly-step-4-cream.webp", w: 1200, h: 1593, alt: "Step 4: step back with open hands, thread taut" },
  { src: "/steps/fly-step-5-cream.webp", w: 1200, h: 1593, alt: "Step 5: raise your hands and the can flies to you" },
];

export function StepImage({ i, white = false }: { i: number; white?: boolean }) {
  const c = CARDS[i];
  const src = white && !c.src.includes("scream") ? c.src.replace("-cream.webp", "-white.webp") : c.src;
  return <Image src={src} alt={c.alt} width={c.w} height={c.h} unoptimized className="step-img" />;
}
export const STEP_COUNT = CARDS.length;
