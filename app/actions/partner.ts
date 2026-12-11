"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { createClient as createPlain } from "@supabase/supabase-js";
import { admin } from "@/lib/supabase/admin";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/config";
import { sendEmail } from "@/lib/email/send";
import { partnerResetEmail, partnerWelcomeEmail } from "@/lib/email/affiliate";
import { CODE_CHANGE_DAYS, cleanCode } from "@/lib/partnerCode";
import { codeProblem } from "@/lib/partnerCodeServer";
import { loadPartner, partnerSession } from "@/lib/partnerAuth";
import { partnerEarnings } from "@/lib/partnerEarnings";
import { fmtMinor } from "@/lib/currency";
import { SUPPORT_EMAIL } from "@/lib/contact";

export type FormState = { ok?: boolean; message?: string; step?: "2fa"; go?: string } | null;
export type TotpSetup = { factorId: string; qr: string; secret: string } | { error: string };

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SITE = "https://itflew.com";
const DAY = 86400000;
const str = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);
const otp = (v: FormDataEntryValue | null) => String(v ?? "").replace(/\D/g, "").slice(0, 6);
const passwordProblem = (p: string) => (p.length < 8 ? "Use at least 8 characters for your password." : p.length > 72 ? "That password is too long." : null);

async function signedIn() {
  const s = await partnerSession();
  if (!s.user || s.needsMfa) return null;
  const partner = await loadPartner(s.user.id);
  return partner ? { ...s, user: s.user, partner } : null;
}

// ---------- Code picker ----------

export async function checkCode(raw: string): Promise<{ ok: boolean; message: string }> {
  const code = cleanCode(String(raw ?? ""));
  const me = await signedIn().catch(() => null);
  if (me && code === me.partner.code) return { ok: false, message: "That's your current code." };
  const problem = await codeProblem(code, me?.partner.code);
  return problem ? { ok: false, message: problem } : { ok: true, message: "Available" };
}

// ---------- Join, log in, log out ----------

export async function signUp(_: FormState, fd: FormData): Promise<FormState> {
  if (str(fd.get("website"), 10)) return { message: "Something went wrong. Try again." }; // bots fill hidden fields
  const name = str(fd.get("name"), 80);
  const email = str(fd.get("email"), 254).toLowerCase();
  const password = String(fd.get("password") ?? "");
  const code = cleanCode(String(fd.get("code") ?? ""));
  if (!name) return { message: "Add your name." };
  if (!EMAIL.test(email)) return { message: "That email doesn't look right." };
  const pw = passwordProblem(password);
  if (pw) return { message: pw };
  if (fd.get("agree") !== "on") return { message: "Please accept the partner terms." };
  const problem = await codeProblem(code);
  if (problem) return { message: problem };

  const db = admin();
  const { data: created, error: authErr } = await db.auth.admin.createUser({ email, password, email_confirm: true, user_metadata: { name, partner: true } });
  if (authErr || !created.user) {
    if (/already|registered|exists/i.test(authErr?.message ?? "")) return { message: "There's already an account with this email. Log in instead." };
    console.error("partner signup auth", authErr);
    return { message: "Something went wrong. Try again." };
  }
  const { error } = await db.from("affiliates").insert({ code, name, email, payout: "", token: randomBytes(18).toString("base64url"), user_id: created.user.id });
  if (error) {
    await db.auth.admin.deleteUser(created.user.id);
    if (error.code === "23505") return { message: /email/.test(error.message) ? "There's already a partner with this email. Log in instead." : "That code was just taken. Try another." };
    console.error("partner signup row", error);
    return { message: "Something went wrong. Try again." };
  }
  const { sb } = await partnerSession();
  await sb.auth.signInWithPassword({ email, password });
  // welcome email goes out after the response, so joining isn't held up by it
  after(async () => { try { await sendEmail(email, partnerWelcomeEmail({ first: name.split(" ")[0], code })); } catch (e) { console.error("partner welcome email", e); } });
  return { ok: true, go: "/partners/dashboard" }; // the browser does a full page load (see useGo)
}

export async function logIn(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd.get("email"), 254).toLowerCase();
  const password = String(fd.get("password") ?? "");
  if (!EMAIL.test(email) || !password) return { message: "Enter your email and password." };
  const { sb } = await partnerSession();
  const { error } = await sb.auth.signInWithPassword({ email, password });
  if (error) return { message: /rate|too many/i.test(error.message) ? "Too many attempts. Wait a few minutes and try again." : "Wrong email or password." };
  const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") return { step: "2fa" };
  return { ok: true, go: "/partners/dashboard" }; // the browser does a full page load (see useGo)
}

async function verifyTotp(code: string) {
  const { sb } = await partnerSession();
  const { data } = await sb.auth.mfa.listFactors();
  const factor = data?.totp?.find((f) => f.status === "verified");
  if (!factor) return false;
  const { error } = await sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
  return !error;
}

export async function logIn2fa(_: FormState, fd: FormData): Promise<FormState> {
  const code = otp(fd.get("otp"));
  if (code.length !== 6) return { step: "2fa", message: "Enter the 6-digit code from your authenticator app." };
  if (!(await verifyTotp(code))) return { step: "2fa", message: "That code didn't work. Codes change every 30 seconds, so try the newest one." };
  return { ok: true, go: "/partners/dashboard" }; // the browser does a full page load (see useGo)
}

export async function logOut() {
  const { sb } = await partnerSession();
  await sb.auth.signOut();
  redirect("/partners");
}

// ---------- Password reset (emails come from It Flew!, not Supabase) ----------

export async function forgotPassword(_: FormState, fd: FormData): Promise<FormState> {
  const email = str(fd.get("email"), 254).toLowerCase();
  if (!EMAIL.test(email)) return { message: "That email doesn't look right." };
  try {
    const { data } = await admin().auth.admin.generateLink({ type: "recovery", email });
    const th = data?.properties?.hashed_token;
    if (th) await sendEmail(email, partnerResetEmail({ link: `${SITE}/partners/reset?th=${encodeURIComponent(th)}` }));
  } catch (e) {
    console.error("partner reset", e);
  }
  return { ok: true, message: "If there's a partner account for that email, a reset link is on its way. It works once and expires in an hour." };
}

export async function resetPassword(_: FormState, fd: FormData): Promise<FormState> {
  const th = String(fd.get("th") ?? "");
  const password = String(fd.get("password") ?? "");
  const pw = passwordProblem(password);
  if (pw) return { message: pw };
  const s = await partnerSession();
  let sb = s.sb;
  if (!s.user) {
    const { error } = await sb.auth.verifyOtp({ type: "recovery", token_hash: th });
    if (error) return { message: "This reset link has expired or was already used. Ask for a new one." };
    sb = (await partnerSession()).sb;
  }
  // A reset email alone never gets past the authenticator: ask for the code too.
  const { data: aal } = await sb.auth.mfa.getAuthenticatorAssuranceLevel();
  if (aal?.nextLevel === "aal2" && aal.currentLevel !== "aal2") {
    const code = otp(fd.get("otp"));
    if (code.length !== 6) return { step: "2fa", message: "Your account uses an authenticator app. Enter its 6-digit code to finish." };
    if (!(await verifyTotp(code))) return { step: "2fa", message: "That code didn't work. Try the newest one." };
  }
  const { error } = await sb.auth.updateUser({ password });
  if (error) return { message: /different|same/i.test(error.message) ? "Pick a password you haven't used here before." : "Couldn't save your password. Try again." };
  return { ok: true, go: "/partners/dashboard" }; // the browser does a full page load (see useGo)
}

// ---------- Settings ----------

export async function savePayout(_: FormState, fd: FormData): Promise<FormState> {
  const me = await signedIn();
  if (!me) return { message: "Please log in again." };
  const payout = str(fd.get("payout"), 254).toLowerCase();
  const handle = str(fd.get("handle"), 120) || null;
  if (payout && !EMAIL.test(payout)) return { message: "That PayPal email doesn't look right." };
  const { error } = await admin().from("affiliates").update({ payout, handle }).eq("user_id", me.user.id);
  if (error) return { message: "Couldn't save. Try again." };
  revalidatePath("/partners/settings");
  revalidatePath("/partners/dashboard");
  return { ok: true, message: "Saved." };
}

export async function changePassword(_: FormState, fd: FormData): Promise<FormState> {
  const me = await signedIn();
  if (!me) return { message: "Please log in again." };
  const current = String(fd.get("current") ?? "");
  const next = String(fd.get("next") ?? "");
  const pw = passwordProblem(next);
  if (pw) return { message: pw };
  // Check the current password on a throwaway client so the real session isn't touched.
  const probe = createPlain(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
  const { error: bad } = await probe.auth.signInWithPassword({ email: me.partner.email, password: current });
  if (bad) return { message: "Your current password isn't right." };
  await probe.auth.signOut().catch(() => {});
  const { error } = await me.sb.auth.updateUser({ password: next });
  if (error) return { message: /different|same/i.test(error.message) ? "Pick a new password, not your current one." : "Couldn't change your password. Try again." };
  return { ok: true, message: "Password changed." };
}

export async function startTotp(): Promise<TotpSetup> {
  const me = await signedIn();
  if (!me) return { error: "Please log in again." };
  const { data: list } = await me.sb.auth.mfa.listFactors();
  for (const f of list?.all ?? []) if (f.status !== "verified") await me.sb.auth.mfa.unenroll({ factorId: f.id });
  const { data, error } = await me.sb.auth.mfa.enroll({ factorType: "totp", issuer: "It Flew!", friendlyName: `Authenticator ${Date.now()}` });
  if (error || !data) return { error: "Couldn't start setup. Try again." };
  return { factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret };
}

export async function confirmTotp(_: FormState, fd: FormData): Promise<FormState> {
  const me = await signedIn();
  if (!me) return { message: "Please log in again." };
  const factorId = String(fd.get("factorId") ?? "");
  const code = otp(fd.get("otp"));
  if (code.length !== 6) return { message: "Enter the 6-digit code from the app." };
  const { error } = await me.sb.auth.mfa.challengeAndVerify({ factorId, code });
  if (error) return { message: "That code didn't work. Try the newest one." };
  revalidatePath("/partners/settings");
  return { ok: true, message: "Two-step login is on." };
}

export async function disableTotp(_: FormState, fd: FormData): Promise<FormState> {
  const me = await signedIn();
  if (!me) return { message: "Please log in again." };
  const code = otp(fd.get("otp"));
  const { data } = await me.sb.auth.mfa.listFactors();
  const factor = data?.totp?.find((f) => f.status === "verified");
  if (!factor) return { ok: true, message: "Two-step login is off." };
  const { error: bad } = await me.sb.auth.mfa.challengeAndVerify({ factorId: factor.id, code });
  if (bad) return { message: "Enter a current code from your app to turn this off." };
  const { error } = await me.sb.auth.mfa.unenroll({ factorId: factor.id });
  if (error) return { message: "Couldn't turn it off. Try again." };
  revalidatePath("/partners/settings");
  return { ok: true, message: "Two-step login is off." };
}

// Change your code, once every 10 days. Past orders move to the new code.
export async function changePartnerCode(_: FormState, fd: FormData): Promise<FormState> {
  const me = await signedIn();
  if (!me) return { message: "Please log in again." };
  const code = cleanCode(String(fd.get("code") ?? ""));
  const old = me.partner.code;
  if (code === old) return { message: "That's already your code." };
  if (me.partner.code_changed_at) {
    const next = new Date(new Date(me.partner.code_changed_at).getTime() + CODE_CHANGE_DAYS * DAY);
    if (next.getTime() > Date.now()) return { message: `You can change your code again on ${next.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}.` };
  }
  const problem = await codeProblem(code, old);
  if (problem) return { message: problem };
  const db = admin();
  const { error } = await db.from("affiliates").update({ code, code_changed_at: new Date().toISOString() }).eq("user_id", me.user.id).eq("code", old);
  if (error) return { message: error.code === "23505" ? "That code was just taken. Try another." : "Something went wrong. Try again." };
  const { error: moveErr } = await db.from("orders").update({ affiliate_code: code }).eq("affiliate_code", old);
  if (moveErr) console.error("partner code change: orders not moved", old, code, moveErr);
  await db.from("partner_link_opens").update({ code }).eq("code", old).then(() => {}, () => {});
  revalidatePath("/partners/dashboard");
  return { ok: true, message: `Your code is now ${code}.` };
}

// Ask for the balance that's past the 14-day hold and over the minimum. We pay it by PayPal and mark it paid in admin.
export async function requestPayout(_: FormState, fd: FormData): Promise<FormState> {
  void fd;
  const me = await signedIn();
  if (!me) return { message: "Please log in again." };
  if (me.partner.status !== "active") return { message: "Your partner account is paused." };
  if (!me.partner.payout) return { message: "Add your PayPal email in Settings first." };
  const e = await partnerEarnings(me.partner.code, me.user.id);
  if (e.openRequest) return { message: "You already have a payout on the way." };
  if (!Object.keys(e.payable).length) return { message: "You don't have enough ready to withdraw yet." };
  const { error } = await admin().from("partner_payouts").insert({ user_id: me.user.id, code: me.partner.code, amounts: e.payable, paypal: me.partner.payout });
  if (error) return { message: "Couldn't request your payout. Try again." };
  const total = Object.entries(e.payable).map(([c, v]) => fmtMinor(v, c)).join(" + ");
  try {
    await sendEmail(SUPPORT_EMAIL, {
      subject: `Partner payout request: ${me.partner.code} (${total})`,
      html: `<p>${me.partner.name} (${me.partner.code}) asked for a payout of <strong>${total}</strong>.</p><p>PayPal: ${me.partner.payout}</p><p>Pay it, then mark it paid in admin: https://itflew.com/admin</p>`,
      text: `${me.partner.name} (${me.partner.code}) asked for a payout of ${total}.\nPayPal: ${me.partner.payout}\nPay it, then mark it paid in admin: https://itflew.com/admin`,
    });
  } catch (err) { console.error("payout request email", err); }
  revalidatePath("/partners/dashboard");
  return { ok: true, message: `Payout of ${total} requested. We'll send it to ${me.partner.payout} within 7 days.` };
}
