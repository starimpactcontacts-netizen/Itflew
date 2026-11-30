import type { MetadataRoute } from "next";

const BASE = "https://itflew.com";

// Images listed per page so Google keeps indexing them, including retired hero art (archived, files kept live).
const IMAGES: Record<string, string[]> = {
  "": ["/hero-v6.webp", "/hero-v6-wide.webp", "/hero-v5.webp", "/hero-v4.webp", "/it-wordmark.webp", "/itr-jacket.webp", "/emblem-black.svg"],
  "/products/levitation-pod": [
    "/product/reel-angle-v2.webp",
    "/product/reel-front-v2.webp",
    "/product/reel-jacket-v2.webp",
    "/product/levitation-pod-share.jpg",
    "/videos/tutorial-poster.webp",
  ],
  "/about": ["/product/reel-angle-v2.webp"],
};

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/products/levitation-pod", "/about", "/track", "/contact", "/shipping-returns", "/privacy", "/terms"].map((p) => ({
    url: BASE + p,
    changeFrequency: p === "" || p === "/products/levitation-pod" ? "weekly" : "monthly",
    priority: p === "" ? 1 : p === "/products/levitation-pod" ? 0.9 : p === "/about" ? 0.7 : 0.4,
    lastModified: new Date(),
    ...(IMAGES[p] ? { images: IMAGES[p].map((src) => BASE + src) } : {}),
  }));
}
