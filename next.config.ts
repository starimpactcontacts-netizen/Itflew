import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // old product URL → readable one (query strings like ?view=jacket carry over)
  async redirects() {
    return [
      { source: "/products/itr", destination: "/products/fly-thread", permanent: true },
      { source: "/products/levitation-pod", destination: "/products/fly-thread", permanent: true },
      { source: "/products/invisible-thread", destination: "/products/fly-thread", permanent: true },
      { source: "/products/fly-thread-pro-2026", destination: "/products/fly-thread-pro", permanent: true },
      { source: "/products/fly-thread-pro-2", destination: "/products/fly-thread-pro", permanent: true },
      { source: "/affiliates", destination: "/partners", permanent: true },
      { source: "/affiliates/me/:token", destination: "/partners/login", permanent: false },
      { source: "/partners/me/:token", destination: "/partners/login", permanent: false },
    ];
  },
  images: {
    // allow full-quality output for the hero art
    qualities: [75, 100],
    formats: ["image/avif", "image/webp"],
  },
};

export default nextConfig;
