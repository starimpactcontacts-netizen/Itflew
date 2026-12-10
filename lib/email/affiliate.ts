import { SANS as FONT, TITLE } from "./style";
import { button, esc, shell } from "./review";
import { PLAYBOOK, RULES } from "@/lib/affiliatePlaybook";

const DASH = "https://itflew.com/partners/dashboard";

export function partnerWelcomeEmail(o: { first: string; code: string; again?: boolean }) {
  const subject = o.again ? "Your It Flew! partner code" : "You're an It Flew! partner";
  const steps = PLAYBOOK.map(([t, b], i) => `<tr><td style="padding:0 28px 14px;font-family:${FONT};font-size:16px;line-height:1.6;color:#333;"><strong style="color:#000;">${i + 1}. ${esc(t)}.</strong> ${esc(b)}</td></tr>`).join("");
  const html = shell(`
<tr><td align="center" style="padding:36px 28px 6px;">
  <div style="${TITLE}font-size:28px;line-height:1.2;color:#000;">${o.again ? "Here's your code again" : `Welcome, ${esc(o.first)}.`}</div>
  <p style="margin:14px 0 0;font-family:${FONT};font-size:17px;line-height:1.6;color:#333;">Anyone who enters your code at checkout gets free shipping, and you earn 20% of their order.</p>
</td></tr>
<tr><td align="center" style="padding:22px 28px 0;">
  <div style="display:inline-block;border:1px dashed #000;border-radius:8px;padding:14px 30px;${TITLE}font-size:28px;letter-spacing:.08em;color:#000;">${esc(o.code)}</div>
</td></tr>
<tr><td align="center" style="padding:24px 28px 26px;">${button(DASH, "Open your dashboard")}</td></tr>
<tr><td style="padding:0 28px 12px;${TITLE}font-size:21px;color:#000;">How to get sales</td></tr>
${steps}
<tr><td style="padding:6px 28px 4px;font-family:${FONT};font-size:15px;line-height:1.6;color:#555;"><strong style="color:#000;">The rules.</strong> ${RULES.map(esc).join(" ")}</td></tr>
<tr><td style="padding:10px 28px 0;font-family:${FONT};font-size:15px;line-height:1.6;color:#555;">Your dashboard shows your sales and earnings, plus copy-ready messages. Log in any time at itflew.com/partners. For extra safety, turn on two-step login in Settings.</td></tr>`);
  const text = `${o.again ? "Here's your code again" : `Welcome, ${o.first}.`}\n\nAnyone who enters your code at checkout gets free shipping, and you earn 20% of their order.\n\nYour code: ${o.code}\nYour dashboard: ${DASH}\n\nHow to get sales\n${PLAYBOOK.map(([t, b], i) => `${i + 1}. ${t}. ${b}`).join("\n")}\n\nThe rules\n${RULES.map((r) => `- ${r}`).join("\n")}\n\nIt Flew! Team`;
  return { subject, html, text };
}

export function partnerResetEmail(o: { link: string }) {
  const subject = "Reset your It Flew! partner password";
  const html = shell(`
<tr><td align="center" style="padding:36px 28px 6px;">
  <div style="${TITLE}font-size:28px;line-height:1.2;color:#000;">Reset your password</div>
  <p style="margin:14px 0 0;font-family:${FONT};font-size:17px;line-height:1.6;color:#333;">Tap the button to choose a new password for your partner account. The link works once and expires in an hour.</p>
</td></tr>
<tr><td align="center" style="padding:24px 28px 10px;">${button(o.link, "Choose a new password")}</td></tr>
<tr><td align="center" style="padding:6px 28px 0;font-family:${FONT};font-size:15px;line-height:1.6;color:#777;">Didn't ask for this? Ignore this email and your password stays the same.</td></tr>`);
  const text = `Reset your password\n\nChoose a new password for your It Flew! partner account (works once, expires in an hour):\n${o.link}\n\nDidn't ask for this? Ignore this email and your password stays the same.\n\nIt Flew! Team`;
  return { subject, html, text };
}
