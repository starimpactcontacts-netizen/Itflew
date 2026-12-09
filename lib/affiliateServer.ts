import "server-only";
import { admin } from "@/lib/supabase/admin";
import { REF_COOKIE, isRefCode } from "./affiliate";

export type Affiliate = { code: string; name: string; email: string; payout: string; handle: string | null; token: string; status: string; created_at: string };

// An active affiliate for this code, or null.
export async function activeAffiliate(code: unknown): Promise<Pick<Affiliate, "code" | "email"> | null> {
  const c = typeof code === "string" ? code.toUpperCase() : "";
  if (!isRefCode(c)) return null;
  try {
    const { data } = await admin().from("affiliates").select("code,email").eq("code", c).eq("status", "active").maybeSingle();
    return data ?? null;
  } catch {
    return null;
  }
}

export function refFromRequest(req: Request) {
  const m = (req.headers.get("cookie") ?? "").match(new RegExp(`(?:^|; )${REF_COOKIE}=([A-Z0-9]{3,20})`));
  return m?.[1] ?? null;
}

// The referring affiliate for this checkout. Buying through your own link earns nothing and gets no free shipping.
export async function referralFor(req: Request, email?: string) {
  const aff = await activeAffiliate(refFromRequest(req));
  if (!aff || (email && aff.email === email)) return null;
  return aff.code;
}
