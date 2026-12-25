import { NextResponse } from "next/server";
import { sendEmail } from "@/lib/email/send";
import { sendInvite } from "@/lib/email/eveReview";

// Sends Eveholm's account emails. Eveholm's database posts only a random row id; the content is collected
// from that database once, so nobody can use this address to send mail of their own.
const EVE_SB = "https://quzehjbasgalunchumfg.supabase.co";
const EVE_KEY = "sb_publishable_s4JZ4cyo_B06q1mxmkEuLQ_nAfNwiXV";
// The server's Resend key may only send from itflew.com. mail.eveholm.com is verified and ready for a key of its own.
const SENDER = { from: "Eveholm <login@itflew.com>", replyTo: "hello@eveholm.com" };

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
    const m = r.ok ? ((await r.json()) as { kind?: string; email?: string; code?: string; name?: string | null; ref?: string } | null) : null;
    if (!m?.email) return NextResponse.json({ ok: false }, { status: 404 });
    if (m.kind === "code" && /^\d{6}$/.test(m.code ?? "")) await sendEmail(m.email, codeEmail(m.code!), `eve-mail-${id}`, SENDER);
    else if (m.kind === "review" && m.ref) await sendInvite({ name: m.name, email: m.email, ref: m.ref }, `eve-mail-${id}`);
    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("eve mail failed", (e as Error).message);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
}
