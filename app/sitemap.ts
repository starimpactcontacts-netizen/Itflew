import type { MetadataRoute } from "next";

const BASE = "https://itflew.com";

// Images listed per page so Google keeps indexing them, including retired hero art (archived, files kept live).
const IMAGES: Record<string, string[]> = {
  "": ["/hero-v10.webp", "/hero-v10-wide.webp", "/hero-v6.webp", "/hero-v6-wide.webp", "/hero-v5.webp", "/hero-v4.webp", "/it-wordmark.webp", "/itr-jacket.webp", "/emblem-black.svg"],
  "/products/fly-thread": [
    "/product/reel-angle-v2.webp",
    "/product/reel-front-v2.webp",
    "/product/reel-jacket-v2.webp",
    "/product/fly-thread-share.jpg",
    "/videos/tutorial-poster.webp",
  ],
  "/products/fly-thread-max": ["/product/fly-thread-max.webp", "/product/fly-thread-max-share.jpg"],
  "/products/fly-thread-pro-2026": ["/product/fly-thread-pro-2026.webp", "/product/fly-thread-pro-2026-share.jpg"],
  "/products/fly-thread-pro": ["/product/fly-thread-pro-1.webp", "/product/fly-thread-pro-share.jpg"],
  "/products/fly-ring": ["/product/fly-ring-1.webp", "/product/fly-ring-2.webp", "/product/fly-ring-share.jpg"],
  "/about": ["/product/reel-angle-v2.webp"],
};

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/products/fly-thread-max", "/products/fly-thread-pro-2026", "/products/fly-thread-pro", "/products/fly-thread", "/products/fly-ring", "/about", "/track", "/contact", "/shipping-returns", "/partners", "/privacy", "/terms"].map((p) => ({
    url: BASE + p,
    changeFrequency: p === "" || p === "/products/fly-thread" ? "weekly" : "monthly",
    priority: p === "" ? 1 : p === "/products/fly-thread" ? 0.9 : p === "/about" ? 0.7 : 0.4,
    lastModified: new Date(),
    ...(IMAGES[p] ? { images: IMAGES[p].map((src) => BASE + src) } : {}),
  }));
}
