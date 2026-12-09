import { NextResponse } from "next/server";
import { activeAffiliate } from "@/lib/affiliateServer";
import { REF_COOKIE, REF_DAYS } from "@/lib/affiliate";
import { CATALOG } from "@/lib/products";

// Affiliate link: itflew.com/r/CODE[?to=fly-thread-pro]. Saves the referral (30 days, last click wins) and opens the product.
export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const to = new URL(req.url).searchParams.get("to") ?? "";
  const res = NextResponse.redirect(new URL(`/products/${CATALOG[to] ? to : "fly-thread"}`, req.url));
  const aff = await activeAffiliate(code);
  if (aff) res.cookies.set(REF_COOKIE, aff.code, { path: "/", maxAge: REF_DAYS * 86400, sameSite: "lax" });
  return res;
}
