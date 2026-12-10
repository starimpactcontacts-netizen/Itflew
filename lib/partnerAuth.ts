import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { admin } from "@/lib/supabase/admin";

export type PartnerRow = { code: string; name: string; email: string; payout: string; handle: string | null; status: string; created_at: string; code_changed_at: string | null; user_id: string };

// The signed-in user (cookie session) and whether they still owe an authenticator code.
// One verified call to Supabase Auth per request (cached, so the layout and page share it).
// Two-step status comes from the verified user's factors, never from the editable cookie copy.
export const partnerSession = cache(async () => {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { sb, user: null, needsMfa: false, twoStep: false };
  const twoStep = !!user.factors?.some((f) => f.status === "verified" && f.factor_type === "totp");
  const { data: { session } } = await sb.auth.getSession();
  let aal = "aal1";
  try { aal = JSON.parse(Buffer.from(session!.access_token.split(".")[1], "base64url").toString()).aal ?? "aal1"; } catch {}
  return { sb, user, twoStep, needsMfa: twoStep && aal !== "aal2" };
});

export const loadPartner = cache(async (userId: string) => {
  const { data } = await admin().from("affiliates").select("code,name,email,payout,handle,status,created_at,code_changed_at,user_id").eq("user_id", userId).maybeSingle();
  return (data as PartnerRow | null) ?? null;
});

// For partner pages: a fully signed-in partner (password, plus authenticator code if they turned it on).
export async function requirePartner() {
  const s = await partnerSession();
  if (!s.user) redirect("/partners/login");
  if (s.needsMfa) redirect("/partners/login?step=2fa");
  const partner = await loadPartner(s.user.id);
  if (!partner) redirect("/partners/join");
  return { ...s, user: s.user, partner };
}
