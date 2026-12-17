import { NextResponse } from "next/server";
import { activeAffiliate } from "@/lib/affiliateServer";
import { REF_COOKIE, REF_DAYS } from "@/lib/affiliate";
import { CATALOG } from "@/lib/products";
import { BOT } from "@/lib/bots";
import { admin } from "@/lib/supabase/admin";

// Partner link: itflew.com/CODE or itflew.com/r/CODE [?to=slug]. Saves the referral (30 days, last click wins) and opens the product (Fly Thread Mini by default, the lowest price first).
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const to = new URL(req.url).searchParams.get("to") ?? "";
  const res = NextResponse.redirect(new URL(`/products/${CATALOG[to] ? to : "fly-thread"}`, req.url));
  const aff = await activeAffiliate(code);
  if (aff) {
    res.cookies.set(REF_COOKIE, aff.code, { path: "/", maxAge: REF_DAYS * 86400, sameSite: "lax" });
    // Count the open for the partner's dashboard (no IP, no personal data; previews and bots skipped).
    const ua = req.headers.get("user-agent") ?? "";
    if (ua && !BOT.test(ua)) {
      const country = (req.headers.get("x-vercel-ip-country") ?? "").slice(0, 2).toUpperCase() || null;
      await admin().from("partner_link_opens").insert({ code: aff.code, country, device: /mobile|iphone|android|ipad/i.test(ua) ? "mobile" : "desktop" }).then(() => {}, () => {});
    }
  }
  return res;
}
