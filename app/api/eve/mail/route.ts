import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/send";
import { admin } from "@/lib/supabase/admin";
import { sendInvite } from "@/lib/email/eveReview";
import { eveAskEmail, eveOrderEmail, type EveOrderMail } from "@/lib/email/eveOrder";

// Sends Eveholm's account emails. Eveholm's database posts only a random row id; the content is collected
// from that database once, so nobody can use this address to send mail of their own.
const EVE_SB = "https://quzehjbasgalunchumfg.supabase.co";
const EVE_KEY = "sb_publishable_s4JZ4cyo_B06q1mxmkEuLQ_nAfNwiXV";
const REPLY = "hello@eveholm.com";

// Codes come from Eveholm's own address, using a key that can only send from there. If that fails, the
// shared key sends the same code from itflew.com so nobody is locked out.
async function sendCode(to: string, code: string, id: string) {
  const { data } = await admin().from("private_settings").select("value").eq("key", "eve_resend_key").maybeSingle();
  if (data?.value) {
    try {
      await sendEmail(to, codeEmail(code), `eve-mail-${id}`, { from: "Eveholm <login@mail.eveholm.com>", replyTo: REPLY, key: data.value });
      return;
    } catch (e) {
      console.error("eve mail: own sender failed, using shared", (e as Error).message);
    }
  }
  await sendEmail(to, codeEmail(code), `eve-mail-b-${id}`, { from: "Eveholm <login@itflew.com>", replyTo: REPLY });
}

// Order emails only ever come from Eveholm's own address, so a buyer never sees another shop's name. One retry.
async function sendOrder(kind: string, m: EveOrderMail & { email: string }, id: string) {
  const mail = eveOrderEmail(kind, m);
  if (!mail) return;
  const { data } = await admin().from("private_settings").select("value").eq("key", "eve_resend_key").maybeSingle();
  if (!data?.value) throw new Error("eve_resend_key is missing");
  const send = () => sendEmail(m.email, mail, `eve-mail-${id}`, { from: "Eveholm <orders@mail.eveholm.com>", replyTo: REPLY, key: data.value });
  try { await send(); } catch { await new Promise((r) => setTimeout(r, 1500)); await send(); }
}

// Someone wants to pay with crypto. Goes to the shop's own inbox only, and replying writes to the buyer.
async function sendAsk(m: EveOrderMail & { buyer?: string; coin?: string }, id: string) {
  if (!m.buyer || !m.coin) return;
  const mail = eveAskEmail({ ...m, buyer: m.buyer, coin: m.coin });
  const { data } = await admin().from("private_settings").select("value").eq("key", "eve_resend_key").maybeSingle();
  if (!data?.value) throw new Error("eve_resend_key is missing");
  const send = () => sendEmail(REPLY, mail, `eve-mail-${id}`, { from: "Eveholm <orders@mail.eveholm.com>", replyTo: m.buyer!, key: data.value });
  try { await send(); } catch { await new Promise((r) => setTimeout(r, 1500)); await send(); }
}

function codeEmail(code: string) {
  const f = "font-family:-apple-system,BlinkMacSystemFont,'Inter','Helvetica Neue',Arial,sans-serif;color:#111";
  return {
    subject: `${code} is your Eveholm code`,
    html: `<!doctype html><html><body style="margin:0;background:#fff"><div style="max-width:420px;margin:0 auto;padding:40px 24px;${f}"><p style="font-size:16px;font-weight:600;margin:0 0 32px">Eveholm</p><p style="font-size:16px;line-height:1.5;margin:0 0 20px">Your sign-in code:</p><p style="font-size:36px;font-weight:600;letter-spacing:4px;margin:0 0 20px">${code}</p><p style="font-size:14px;line-height:1.5;color:#666;margin:0">It works for 10 minutes. If you didn't ask for it, ignore this email.</p></div></body></html>`,
    text: `Your Eveholm sign-in code: ${code}\n\nIt works for 10 minutes. If you didn't ask for it, ignore this email.`,
  };
}

export async function POST(req: Request) {
  const { id } = (await req.json().catch(() => ({}))) as { id?: unknown };
  if (typeof id !== "string" || !/^[0-9a-f-]{36}$/.test(id)) return NextResponse.json({ ok: false }, { status: 400 });
  try {
    const r = await fetch(`${EVE_SB}/rest/v1/rpc/eve_mail_take`, { method: "POST", headers: { apikey: EVE_KEY, Authorization: `Bearer ${EVE_KEY}`, "Content-Type": "application/json" }, body: JSON.stringify({ mail_id: id }), cache: "no-store" });
    const m = r.ok ? ((await r.json()) as { kind?: string; email?: string; code?: string; name?: string | null; ref?: string; buyer?: string; coin?: string } & EveOrderMail | null) : null;
    if (!m?.email) return NextResponse.json({ ok: false }, { status: 404 });
    if (m.kind === "code" && /^\d{6}$/.test(m.code ?? "")) await sendCode(m.email, m.code!, id);
    else if (m.kind === "review" && m.ref) await sendInvite({ name: m.name, email: m.email, ref: m.ref }, `eve-mail-${id}`);
    else if (m.kind === "crypto_ask") await sendAsk(m, id);
    else if (m.kind?.startsWith("order_")) await sendOrder(m.kind, { ...m, email: m.email }, id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("eve mail failed", (e as Error).message);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
