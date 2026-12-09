import { SANS as FONT, TITLE } from "./style";
import { button, esc, shell } from "./review";
import { PLAYBOOK, RULES } from "@/lib/affiliatePlaybook";

export function affiliateWelcomeEmail(o: { first: string; link: string; dashboard: string; again?: boolean }) {
  const subject = o.again ? "Your It Flew! affiliate link" : "You're in: your It Flew! affiliate link";
  const steps = PLAYBOOK.map(([t, b], i) => `<tr><td style="padding:0 28px 14px;font-family:${FONT};font-size:16px;line-height:1.6;color:#333;"><strong style="color:#000;">${i + 1}. ${esc(t)}.</strong> ${esc(b)}</td></tr>`).join("");
  const html = shell(`
<tr><td align="center" style="padding:36px 28px 6px;">
  <div style="${TITLE}font-size:28px;line-height:1.2;color:#000;">${o.again ? "Here's your link again" : `Welcome, ${esc(o.first)}.`}</div>
  <p style="margin:14px 0 0;font-family:${FONT};font-size:17px;line-height:1.6;color:#333;">You earn 20% of every order placed through your link, and everyone who uses it gets free shipping.</p>
</td></tr>
<tr><td align="center" style="padding:22px 28px 0;">
  <div style="display:inline-block;border:1px dashed #000;border-radius:8px;padding:14px 20px;font-family:${FONT};font-size:17px;color:#000;word-break:break-all;">${esc(o.link)}</div>
</td></tr>
<tr><td align="center" style="padding:24px 28px 26px;">${button(o.dashboard, "Open your dashboard")}</td></tr>
<tr><td style="padding:0 28px 12px;${TITLE}font-size:21px;color:#000;">How to get sales</td></tr>
${steps}
<tr><td style="padding:6px 28px 4px;font-family:${FONT};font-size:15px;line-height:1.6;color:#555;"><strong style="color:#000;">The rules.</strong> ${RULES.map(esc).join(" ")}</td></tr>
<tr><td style="padding:10px 28px 0;font-family:${FONT};font-size:15px;line-height:1.6;color:#555;">Your dashboard shows your sales and earnings, plus copy-ready messages. Keep this email: the dashboard link is private to you.</td></tr>`);
  const text = `${o.again ? "Here's your link again" : `Welcome, ${o.first}.`}\n\nYou earn 20% of every order placed through your link, and everyone who uses it gets free shipping.\n\nYour link: ${o.link}\nYour dashboard (private): ${o.dashboard}\n\nHow to get sales\n${PLAYBOOK.map(([t, b], i) => `${i + 1}. ${t}. ${b}`).join("\n")}\n\nThe rules\n${RULES.map((r) => `- ${r}`).join("\n")}\n\nIt Flew! Team`;
  return { subject, html, text };
}
