export type Product = {
  slug: string;
  name: string;
  short: string;
  image: string; // small product shot for bag, checkout and emails
  bagNote: (qty: number) => string; // what's included, shown in bag/checkout/email
  price: number; // USD — placeholder, set the real price here
  soldOut?: boolean; // true = shown as Out of stock and can't be added to the bag or bought
  model?: string; // model year shown above the name, e.g. "2024 model"
  comingSoon?: boolean; // with soldOut: shown as Coming soon instead of Out of stock
  blurb: string;
  details: string[];
};

export const ITR: Product = {
  slug: "fly-thread",
  name: "Fly Thread Mini",
  short: "Pocket reel for light objects",
  image: "/product/reel-angle-v2.webp",
  bagNote: (q) => `Buy 1, Get 3 · ${q * 3} reels included`,
  price: 19,
  blurb:
    "A pocket-sized reel loaded with invisible thread for light objects. Clip it on, pull it out, and make rings, bills, cards and straws rise from your fingertips, then let it all vanish back into the reel. For the can trick, see Fly Thread Pro.",
  details: [
    "Compact reel — fits a pocket or clips under a jacket",
    "Loaded with ultra-fine invisible thread",
    "Smooth, quiet retraction",
    "For light objects: rings, bills, cards, straws",
    "Beginner friendly, pro approved",
  ],
};

export const RING: Product = {
  slug: "fly-ring",
  name: "Fly Ring",
  short: "Magnetic PK ring",
  image: "/product/fly-ring-hands.webp",
  bagNote: (q) => `All 3 sizes included · ${q * 3} rings`,
  price: 29,
  blurb:
    "A stainless steel band with a strong rare-earth magnet hidden inside. It looks like any ring, yet it lets you slide coins, spin pens, move paper clips and swing a compass needle with nothing touching them.",
  details: [
    "Looks like a regular silver and black band",
    "Strong rare-earth magnet hidden inside",
    "All 3 sizes in every order: S, M and L",
    "Stainless steel finish",
    "Works with coins, keys, clips, pens and more",
  ],
};

export const PRO: Product = {
  slug: "fly-thread-pro",
  name: "Fly Thread Pro",
  model: "2024 model",
  short: "Telekinesis can rig",
  image: "/product/fly-thread-pro-thumb.webp",
  bagNote: () => "Complete rig · ready to perform",
  price: 49,
  blurb:
    "The big brother of Fly Thread Mini. A compact black rig that hides in your hand and lets you lift a full-size soda can off the table and float it up to your palm.",
  details: [
    "Lifts a standard soda can up into your hand",
    "Compact black rig that hides in your palm",
    "Built for repeat performances",
    "Works close up, in person or on camera",
    "Easy to learn with a little practice",
  ],
};

export const MAX: Product = {
  slug: "fly-thread-max",
  name: "Fly Thread Max",
  short: "Premium motorised reel",
  image: "/product/fly-thread-max-thumb.webp",
  bagNote: () => "Rechargeable reel · ready to perform",
  price: 120,
  soldOut: true,
  comingSoon: true,
  blurb:
    "The top of the Fly Thread line. A pocket-size motorised reel, 6.5 × 5.3 × 2.5 cm, with an on/off switch, a press button on top and USB-C charging.",
  details: [
    "Pocket size: 6.5 × 5.3 × 2.5 cm",
    "Rechargeable over USB-C",
    "On/off switch on the side",
    "Press button on top",
  ],
};

export const PRO2: Product = {
  slug: "fly-thread-pro-2",
  name: "Fly Thread Pro 2",
  model: "2026 model",
  short: "Retractable thread reel",
  image: "/product/fly-thread-pro-2-thumb.webp",
  bagNote: () => "Reel with thread and stopper",
  price: 32,
  soldOut: true,
  comingSoon: true,
  blurb:
    "Fly Thread Pro 2, the 2026 model. A compact matte black reel with black thread that runs out through a metal guide and ends in a metal stopper.",
  details: [
    "Compact matte black case",
    "Black thread through a metal guide",
    "Metal stopper on the end of the thread",
  ],
};

export const CATALOG: Record<string, Product> = { [MAX.slug]: MAX, [PRO2.slug]: PRO2, [PRO.slug]: PRO, [ITR.slug]: ITR, [RING.slug]: RING };
export const productBySlug = (slug: string) => CATALOG[slug];

export const formatPrice = (n: number) => `$${n.toFixed(2)}`;
