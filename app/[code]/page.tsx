import { notFound, redirect } from "next/navigation";
import { activeAffiliate } from "@/lib/affiliateServer";
import { isRefCode } from "@/lib/affiliate";

// Partner short link: itflew.com/esper. Only real, active partner codes resolve; anything else is a normal 404.
// Site pages (/about, /terms…) always win over this route, and those names are reserved as codes.
export default async function PartnerShortLink({ params, searchParams }: { params: Promise<{ code: string }>; searchParams: Promise<{ to?: string | string[] }> }) {
  const { code } = await params;
  const c = decodeURIComponent(code).toUpperCase();
  if (!isRefCode(c)) notFound();
  const aff = await activeAffiliate(c);
  if (!aff) notFound();
  const { to } = await searchParams;
  redirect(`/r/${aff.code}${typeof to === "string" && to ? `?to=${encodeURIComponent(to)}` : ""}`);
}
