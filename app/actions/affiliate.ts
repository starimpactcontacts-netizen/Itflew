"use server";

import { randomBytes } from "node:crypto";
import { revalidatePath } from "next/cache";
import { admin } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/send";
import { partnerWelcomeEmail } from "@/lib/email/affiliate";
import { CODE_CHANGE_DAYS, cleanCode } from "@/lib/partnerCode";
import { codeProblem } from "@/lib/partnerCodeServer";

export type AffiliateState = { ok: boolean; message: string; token?: string } | null;
export type CodeState = { ok: boolean; message: string; code?: string } | null;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SITE = "https://itflew.com";
const DAY = 86400000;
const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);

async function welcome(to: string, name: string, code: string, token: string, again = false) {
  try {
    await sendEmail(to, partnerWelcomeEmail({ first: name.split(" ")[0], code, dashboard: `${SITE}/partners/me/${token}`, again }));
  } catch (e) {
    console.error("partner welcome email", e);
  }
}

// Live availability check for the code picker. Partner codes are public by design (people share them).
export async function checkCode(raw: string, token?: string): Promise<{ ok: boolean; message: string }> {
  const code = cleanCode(String(raw ?? ""));
  let mine: string | undefined;
  if (token && /^[A-Za-z0-9_-]{20,64}$/.test(token)) {
    const { data } = await admin().from("affiliates").select("code").eq("token", token).maybeSingle();
    mine = data?.code;
  }
  if (mine && code === mine) return { ok: false, message: "That's your current code." };
  const problem = await codeProblem(code, mine);
  return problem ? { ok: false, message: problem } : { ok: true, message: "Available" };
}

export async function joinAffiliate(_: AffiliateState, fd: FormData): Promise<AffiliateState> {
  const name = clean(fd.get("name"), 80);
  const email = clean(fd.get("email"), 254).toLowerCase();
  const payout = clean(fd.get("payout"), 254);
  const handle = clean(fd.get("handle"), 120) || null;
  const code = cleanCode(String(fd.get("code") ?? ""));
  if (!name) return { ok: false, message: "Add your name." };
  if (!EMAIL.test(email)) return { ok: false, message: "That email doesn't look right." };
  if (!EMAIL.test(payout)) return { ok: false, message: "Add the PayPal email we should pay you at." };
  if (fd.get("agree") !== "on") return { ok: false, message: "Please accept the partner terms." };

  const db = admin();
  const { data: existing } = await db.from("affiliates").select("code,token,name").eq("email", email).maybeSingle();
  if (existing) {
    // Never reveal the dashboard here: the link goes to the inbox that owns it.
    await welcome(email, existing.name, existing.code, existing.token, true);
    return { ok: true, message: "You're already a partner. We've emailed your code and dashboard again." };
  }

  const problem = await codeProblem(code);
  if (problem) return { ok: false, message: problem };
  const token = randomBytes(18).toString("base64url");
  const { error } = await db.from("affiliates").insert({ code, name, email, payout, handle, token });
  if (error) {
    if (error.code === "23505") return /email/.test(error.message) ? { ok: true, message: "You're already a partner. Check your email for your code." } : { ok: false, message: "That code was just taken. Try another." };
    return { ok: false, message: "Something went wrong. Try again." };
  }
  await welcome(email, name, code, token);
  return { ok: true, message: "You're in.", token };
}

// Change your code from the dashboard, once every 10 days. Past orders move to the new code.
export async function changePartnerCode(_: CodeState, fd: FormData): Promise<CodeState> {
  const token = String(fd.get("token") ?? "");
  const code = cleanCode(String(fd.get("code") ?? ""));
  if (!/^[A-Za-z0-9_-]{20,64}$/.test(token)) return { ok: false, message: "Something went wrong. Reload the page." };
  const db = admin();
  const { data: me } = await db.from("affiliates").select("code,code_changed_at").eq("token", token).maybeSingle();
  if (!me) return { ok: false, message: "Something went wrong. Reload the page." };
  if (code === me.code) return { ok: false, message: "That's already your code." };
  if (me.code_changed_at) {
    const next = new Date(new Date(me.code_changed_at).getTime() + CODE_CHANGE_DAYS * DAY);
    if (next.getTime() > Date.now()) return { ok: false, message: `You can change your code again on ${next.toLocaleDateString("en-GB", { day: "numeric", month: "long" })}.` };
  }
  const problem = await codeProblem(code, me.code);
  if (problem) return { ok: false, message: problem };
  const { error } = await db.from("affiliates").update({ code, code_changed_at: new Date().toISOString() }).eq("token", token).eq("code", me.code);
  if (error) return { ok: false, message: error.code === "23505" ? "That code was just taken. Try another." : "Something went wrong. Try again." };
  const { error: moveErr } = await db.from("orders").update({ affiliate_code: code }).eq("affiliate_code", me.code);
  if (moveErr) console.error("partner code change: orders not moved", me.code, code, moveErr);
  revalidatePath(`/partners/me/${token}`);
  return { ok: true, message: `Your code is now ${code}.`, code };
}
