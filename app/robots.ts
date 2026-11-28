import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: ["/checkout", "/api/", "/admin"] }, sitemap: "https://itflew.com/sitemap.xml" };
}
