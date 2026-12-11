import { admin } from "@/lib/supabase/admin";

// Cookieless visit counting. Stores a random per-tab id, the page, the referring site, country and phone/desktop.
// No IP address, no user agent, nothing that identifies a person.
const BOT = /bot|crawl|spider|slurp|headless|lighthouse|preview|facebookexternalhit|embedly|whatsapp|telegram|discord|curl|wget|python|node-fetch|axios|playwright|puppeteer/i;

function kindFor(path: string, k: unknown) {
  if (k === "cart") return "cart";
  if (path.startsWith("/checkout/success")) return "order";
  if (path.startsWith("/checkout")) return "checkout";
  if (path.startsWith("/products/")) return "product";
  return "view";
}

export async function POST(req: Request) {
  const ua = req.headers.get("user-agent") ?? "";
  if (!ua || BOT.test(ua)) return new Response(null, { status: 204 });
  let b: { sid?: unknown; k?: unknown; p?: unknown; r?: unknown };
  try { b = JSON.parse(await req.text()); } catch { return new Response(null, { status: 400 }); }
  const sid = typeof b.sid === "string" && /^[a-z0-9]{8,40}$/i.test(b.sid) ? b.sid : null;
  const path = typeof b.p === "string" && b.p.startsWith("/") ? b.p.slice(0, 200) : null;
  if (!sid || !path || path.startsWith("/admin") || path.startsWith("/partners") || path.startsWith("/api")) return new Response(null, { status: 204 });
  let ref: string | null = null;
  if (typeof b.r === "string" && b.r) {
    try { const h = new URL(b.r).hostname.replace(/^www\./, "").slice(0, 100); if (h && !h.endsWith("itflew.com")) ref = h; } catch {}
  }
  // In-app browsers often hide the referrer; their user agent still names the app.
  if (!ref && typeof b.r === "string") {
    const app = /musical_ly|bytedance|tiktok|trill/i.test(ua) ? "tiktok.com" : /instagram/i.test(ua) ? "instagram.com" : /FBAN|FBAV|FB_IAB/.test(ua) ? "facebook.com" : /snapchat/i.test(ua) ? "snapchat.com" : null;
    if (app) ref = app;
  }
  const country = (req.headers.get("x-vercel-ip-country") ?? "").slice(0, 2).toUpperCase() || null;
  const device = /mobile|iphone|android|ipad/i.test(ua) ? "mobile" : "desktop";
  await admin().from("site_events").insert({ sid, kind: kindFor(path, b.k), path, ref, country, device }).then(() => {}, () => {});
  return new Response(null, { status: 204 });
}
