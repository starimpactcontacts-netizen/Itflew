import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { admin } from "@/lib/supabase/admin";

export type PartnerRow = { code: string; name: string; email: string; payout: string; handle: string | null; status: string; created_at: string; code_changed_at: string | null; user_id: string };

// The signed-in user (cookie session) and whether they still owe an authenticator code.
export async function partnerSession() {
  const sb = await createClient();
  const { data: { user } } = await sb.auth.getUser();
  if (!user) return { sb, user: null, needsMfa: false };
  const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  return { sb, user, needsMfa: aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2" };
}

export async function loadPartner(userId: string) {
  const { data } = await admin().from("affiliates").select("code,name,email,payout,handle,status,created_at,code_changed_at,user_id").eq("user_id", userId).maybeSingle();
  return (data as PartnerRow | null) ?? null;
}

// For partner pages: a fully signed-in partner (password, plus authenticator code if they turned it on).
export async function requirePartner() {
  const s = await partnerSession();
  if (!s.user) redirect("/partners/login");
  if (s.needsMfa) redirect("/partners/login?step=2fa");
  const partner = await loadPartner(s.user.id);
  if (!partner) redirect("/partners/join");
  return { ...s, user: s.user, partner };
}
