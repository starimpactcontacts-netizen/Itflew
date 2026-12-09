"use server";

import { randomBytes } from "node:crypto";
import { admin } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/send";
import { affiliateWelcomeEmail } from "@/lib/email/affiliate";
import { refLink } from "@/lib/affiliate";

export type AffiliateState = { ok: boolean; message: string; token?: string } | null;

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const SITE = "https://itflew.com";
const clean = (v: FormDataEntryValue | null, max: number) => String(v ?? "").trim().replace(/\s+/g, " ").slice(0, max);

async function welcome(to: string, name: string, code: string, token: string, again = false) {
  try {
    await sendEmail(to, affiliateWelcomeEmail({ first: name.split(" ")[0], link: refLink(code), dashboard: `${SITE}/affiliates/me/${token}`, again }));
  } catch (e) {
    console.error("affiliate welcome email", e);
  }
}

export async function joinAffiliate(_: AffiliateState, fd: FormData): Promise<AffiliateState> {
  const name = clean(fd.get("name"), 80);
  const email = clean(fd.get("email"), 254).toLowerCase();
  const payout = clean(fd.get("payout"), 254);
  const handle = clean(fd.get("handle"), 120) || null;
  if (!name) return { ok: false, message: "Add your name." };
  if (!EMAIL.test(email)) return { ok: false, message: "That email doesn't look right." };
  if (!EMAIL.test(payout)) return { ok: false, message: "Add the PayPal email we should pay you at." };
  if (fd.get("agree") !== "on") return { ok: false, message: "Please accept the affiliate terms." };

  const db = admin();
  const { data: existing } = await db.from("affiliates").select("code,token,name").eq("email", email).maybeSingle();
  if (existing) {
    // Never reveal the dashboard here: the link goes to the inbox that owns it.
    await welcome(email, existing.name, existing.code, existing.token, true);
    return { ok: true, message: "You're already an affiliate. We've emailed your link and dashboard again." };
  }

  const base = (name.normalize("NFKD").toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 10) || "FLY").padEnd(3, "X");
  const token = randomBytes(18).toString("base64url");
  for (let i = 0; i < 6; i++) {
    const code = i === 0 ? base : `${base}${Math.floor(10 + Math.random() * 90)}`;
    const { error } = await db.from("affiliates").insert({ code, name, email, payout, handle, token });
    if (!error) {
      await welcome(email, name, code, token);
      return { ok: true, message: "You're in.", token };
    }
    if (error.code !== "23505") break;
    if (/email/.test(error.message)) return { ok: true, message: "You're already an affiliate. Check your email for your link." };
  }
  return { ok: false, message: "Something went wrong. Try again." };
}
