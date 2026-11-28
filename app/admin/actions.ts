"use server";

import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import { endSession, requireAdmin, startSession } from "@/lib/admin/session";

export type LoginState = { error: string } | null;

export async function login(_: LoginState, form: FormData): Promise<LoginState> {
  const email = String(form.get("email") ?? "").trim().toLowerCase();
  const password = String(form.get("password") ?? "");
  if (!email || !password || email.length > 254 || password.length > 200) return { error: "Enter your email and password." };
  let ok = false;
  try {
    const { data, error } = await admin().rpc("verify_admin", { p_email: email, p_password: password });
    if (error) throw error;
    ok = data === true;
  } catch {
    return { error: "Couldn't sign in right now. Try again in a minute." };
  }
  if (!ok) return { error: "Wrong email or password. After 8 wrong tries, sign-in pauses for 15 minutes." };
  await startSession(email);
  redirect("/admin");
}

export async function logout() {
  await endSession();
  redirect("/admin/login");
}

const TRACK_URLS: Record<string, (n: string) => string> = {
  USPS: (n) => `https://tools.usps.com/go/TrackConfirmAction?tLabels=${n}`,
  UPS: (n) => `https://www.ups.com/track?tracknum=${n}`,
  FedEx: (n) => `https://www.fedex.com/fedextrack/?trknbr=${n}`,
  DHL: (n) => `https://www.dhl.com/global-en/home/tracking/tracking-express.html?tracking-id=${n}`,
  PostNord: (n) => `https://tracking.postnord.com/se/?id=${n}`,
  YunExpress: (n) => `https://www.yuntrack.com/parcelTracking?id=${n}`,
};

export async function updateOrder(form: FormData) {
  await requireAdmin();
  const pi = String(form.get("payment_intent") ?? "");
  const status = String(form.get("status") ?? "processing");
  if (!pi || !["processing", "shipped", "out_for_delivery", "delivered", "cancelled"].includes(status)) return;
  const carrier = String(form.get("carrier") ?? "").trim().slice(0, 40) || null;
  const number = String(form.get("tracking_number") ?? "").trim().replace(/\s+/g, "").slice(0, 80) || null;
  let url = String(form.get("tracking_url") ?? "").trim().slice(0, 500) || null;
  if (url && !/^https:\/\//.test(url)) url = null;
  if (!url && number) url = (carrier && TRACK_URLS[carrier]?.(encodeURIComponent(number))) || `https://t.17track.net/en#nums=${encodeURIComponent(number)}`;
  const patch: Record<string, unknown> = { status, carrier, tracking_number: number, tracking_url: url, updated_at: new Date().toISOString() };
  if (status === "shipped") patch.shipped_at = new Date().toISOString();
  await admin().from("orders").update(patch).eq("payment_intent", pi);
  revalidatePath("/admin");
}
