import { SANS as FONT, TITLE } from "./style";

const SITE = "https://itflew.com";
export const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

export function shell(inner: string) {
  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light">
<link href="https://fonts.googleapis.com/css2?family=Marcellus&display=swap" rel="stylesheet">
<style>@import url('https://fonts.googleapis.com/css2?family=Marcellus&display=swap');:root{color-scheme:light only;}</style>
</head><body style="margin:0;padding:0;background:#f2f2f2;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;overflow:hidden;font-family:${FONT};color:#000;">
<tr><td align="center" bgcolor="#000000" style="background:#000;background-image:linear-gradient(#000,#000);padding:0;line-height:0;font-size:0;">
  <a href="${SITE}" style="text-decoration:none;display:block;"><img src="${SITE}/email-header.png" width="560" alt="IT FLEW!" style="display:block;border:0;width:100%;max-width:560px;height:auto;"></a>
</td></tr>
${inner}
<tr><td style="padding:16px 28px 30px;font-family:${FONT};font-size:16px;line-height:1.6;color:#444;">
  Questions? Just reply to this email, or write to <a href="mailto:support@itflew.com" style="color:#000;">support@itflew.com</a>.
  <div style="margin-top:14px;color:#000;${TITLE}font-size:18px;">It Flew! Team</div>
</td></tr>
<tr><td align="center" bgcolor="#000000" style="background:#000;background-image:linear-gradient(#000,#000);padding:18px;font-family:${FONT};font-size:14px;color:#9a9a9a;">
  It Flew! · Stockholm, Sweden · <a href="https://www.instagram.com/itflewmagic" style="color:#9a9a9a;">@itflewmagic</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

export const button = (href: string, label: string) =>
  `<a href="${esc(href)}" style="display:inline-block;background:#000;background-image:linear-gradient(#000,#000);color:#fff;text-decoration:none;${TITLE}font-size:16px;text-transform:uppercase;letter-spacing:.04em;padding:15px 34px;border-radius:8px;">${esc(label)}</a>`;

export function reviewRequestEmail(o: { first: string; product: string; link: string }) {
  const stars = [1, 2, 3, 4, 5]
    .map((n) => `<a href="${esc(`${o.link}&r=${n}`)}" style="text-decoration:none;color:#c9a24a;font-size:38px;line-height:1;padding:0 4px;">&#9734;</a>`)
    .join("");
  const subject = `How's your ${o.product}?`;
  const html = shell(`
<tr><td align="center" style="padding:36px 28px 6px;">
  <div style="${TITLE}font-size:28px;line-height:1.2;color:#000;">How would you rate your ${esc(o.product)}?</div>
  <p style="margin:14px 0 0;font-family:${FONT};font-size:17px;line-height:1.6;color:#333;">Hi ${esc(o.first)}, it takes a minute and helps other people know what to expect. Good or bad, we want to hear it.</p>
</td></tr>
<tr><td align="center" style="padding:22px 28px 0;">${stars}</td></tr>
<tr><td align="center" style="padding:22px 28px 0;font-family:${FONT};font-size:16px;line-height:1.6;color:#555;">Add a photo or video and get 10% off your next order, whatever rating you give.</td></tr>
<tr><td align="center" style="padding:24px 28px 10px;">${button(o.link, "Write a review")}</td></tr>`);
  const text = `How would you rate your ${o.product}?\n\nHi ${o.first}, it takes a minute and helps other people know what to expect. Good or bad, we want to hear it.\n\nWrite a review: ${o.link}\n\nAdd a photo or video and get 10% off your next order, whatever rating you give.\n\nIt Flew! Team`;
  return { subject, html, text };
}

export function reviewThanksEmail(o: { first: string; code: string }) {
  const subject = "Thanks for your review. Here's 10% off";
  const html = shell(`
<tr><td align="center" style="padding:36px 28px 6px;">
  <div style="${TITLE}font-size:28px;line-height:1.2;color:#000;">Thanks, ${esc(o.first)}.</div>
  <p style="margin:14px 0 0;font-family:${FONT};font-size:17px;line-height:1.6;color:#333;">Your review is live. Here's 10% off your next order for showing it in action.</p>
</td></tr>
<tr><td align="center" style="padding:24px 28px 0;">
  <div style="display:inline-block;border:1px dashed #000;border-radius:8px;padding:14px 26px;${TITLE}font-size:24px;letter-spacing:.08em;color:#000;">${esc(o.code)}</div>
  <p style="margin:10px 0 0;font-family:${FONT};font-size:15px;color:#777;">One use. Enter it at checkout.</p>
</td></tr>
<tr><td align="center" style="padding:24px 28px 10px;">${button(SITE, "Shop It Flew!")}</td></tr>`);
  const text = `Thanks, ${o.first}.\n\nYour review is live. Here's 10% off your next order: ${o.code}\nOne use. Enter it at checkout.\n\nIt Flew! Team`;
  return { subject, html, text };
}
