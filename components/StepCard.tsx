import Image from "next/image";

// Illustrated step cards (public/steps). Shown at original quality.
const CARDS = [
  { src: "/steps/step-1-bw.webp", w: 936, h: 1136, alt: "It Flew! — how Fly Thread works: clip the reel at your collar, draw the thread, make a can fly" },
  { src: "/steps/fly-step-1.webp", w: 1200, h: 1593, alt: "Step 1: clip the reel inside your collar" },
  { src: "/steps/fly-step-2.webp", w: 1200, h: 1593, alt: "Step 2: pinch the bead and draw the invisible thread out" },
  { src: "/steps/fly-step-3.webp", w: 1200, h: 1593, alt: "Step 3: clip the thread's attacher onto the can's tab" },
  { src: "/steps/fly-step-4.webp", w: 1200, h: 1593, alt: "Step 4: step back with open hands, thread taut" },
  { src: "/steps/fly-step-5.webp", w: 1200, h: 1593, alt: "Step 5: raise your hands and the can flies to you" },
];

export function StepImage({ i }: { i: number }) {
  const c = CARDS[i];
  return <Image src={c.src} alt={c.alt} width={c.w} height={c.h} unoptimized className="step-img" />;
}
export const STEP_COUNT = CARDS.length;
