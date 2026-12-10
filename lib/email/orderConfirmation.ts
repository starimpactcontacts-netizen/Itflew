import { SANS, TITLE } from "./style";
import { fmtMinor } from "@/lib/currency";
// Order confirmation email (HTML + plain text), styled like the store: Marcellus, black and white, real wordmark.
export type ConfirmationInput = {
  orderNumber: string;
  name?: string | null;
  lines: { name: string; qty: number; note: string; amount: number }[]; // amount in cents
  subtotal: number; // cents
  discount: number; // cents
  discountLabel?: string | null;
  shipping: number; // cents
  express?: boolean;
  total: number; // cents
  currency?: string; // ISO code, default USD
  address?: {
    line1?: string | null;
    line2?: string | null;
    city?: string | null;
    state?: string | null;
    postal_code?: string | null;
    country?: string | null;
  } | null;
  deliveryFrom: string; // e.g. "Tue, Dec 8"
  deliveryTo: string;
  heardLinks: { label: string; url: string }[];
};

const SITE = "https://itflew.com";
const FONT = SANS;
let CUR = "USD";
const money = (c: number) => fmtMinor(c, CUR);
const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ESC[ch]);

export function orderConfirmationEmail(o: ConfirmationInput) {
  CUR = (o.currency || "USD").toUpperCase();
  const first = (o.name ?? "").trim().split(/\s+/)[0] || "there";
  const addrLines = o.address
    ? [
        o.name,
        o.address.line1,
        o.address.line2,
        [o.address.city, o.address.state, o.address.postal_code].filter(Boolean).join(" "),
        o.address.country,
      ].filter((l): l is string => Boolean(l && String(l).trim()))
    : [];
  const subject = `Your It Flew! order is confirmed (${o.orderNumber})`;

  const row = (l: string, r: string, strong = false) =>
    `<tr><td style="padding:7px 0;font-family:${FONT};font-size:16px;color:${strong ? "#000" : "#444"};">${l}</td>` +
    `<td align="right" style="padding:7px 0;font-family:${FONT};font-size:16px;color:#000;${strong ? "font-size:18px;" : ""}">${r}</td></tr>`;

  const buttons = o.heardLinks
    .map(
      (b) =>
        `<a href="${esc(b.url)}" style="display:inline-block;margin:0 6px 10px 0;padding:10px 18px;border:1px solid #000;border-radius:999px;color:#000;text-decoration:none;font-family:${FONT};font-size:15px;">${esc(b.label)}</a>`
    )
    .join("");

  const html = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light">
<link href="https://fonts.googleapis.com/css2?family=Marcellus&display=swap" rel="stylesheet">
<style>@import url('https://fonts.googleapis.com/css2?family=Marcellus&display=swap');:root{color-scheme:light only;}</style>
</head><body style="margin:0;padding:0;background:#f2f2f2;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;overflow:hidden;font-family:${FONT};color:#000;">
<tr><td align="center" bgcolor="#000000" style="background:#000;background-image:linear-gradient(#000,#000);padding:0;line-height:0;font-size:0;">
  <a href="${SITE}" style="text-decoration:none;display:block;"><img src="${SITE}/email-header.png" width="560" alt="IT FLEW!" style="display:block;border:0;width:100%;max-width:560px;height:auto;"></a>
</td></tr>
<tr><td style="padding:34px 28px 6px;">
  <div style="${TITLE}font-size:28px;line-height:1.2;color:#000;">Thanks, ${esc(first)}. Your order is confirmed.</div>
  <p style="margin:14px 0 0;font-family:${FONT};font-size:17px;line-height:1.6;color:#333;">We're getting your order ready to ship. You'll get another email as soon as it's on its way.</p>
</td></tr>
<tr><td style="padding:24px 28px 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e4e4e4;border-radius:10px;"><tr><td style="padding:16px 20px;">
    <div style="font-family:${FONT};font-size:16px;color:#777;">Order ${esc(o.orderNumber)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">
      ${o.lines.map((l) => row(`${esc(l.name)} × ${l.qty} <span style="color:#777;font-size:14px;">(${esc(l.note)})</span>`, money(l.amount))).join("")}
      ${o.discount > 0 ? row(esc(o.discountLabel || "Discount"), `−${money(o.discount)}`) : ""}
      ${row(o.express ? "Express shipping" : "Shipping", o.shipping ? money(o.shipping) : "Free")}
      <tr><td colspan="2" style="border-top:1px solid #eee;padding-top:2px;font-size:0;line-height:0;">&nbsp;</td></tr>
      ${row("Total paid", money(o.total), true)}
    </table>
  </td></tr></table>
</td></tr>
<tr><td style="padding:22px 28px 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td valign="top" width="50%" style="padding-right:12px;font-family:${FONT};">
      <div style="font-size:16px;color:#777;">Arriving</div>
      <div style="margin-top:4px;font-size:17px;line-height:1.5;color:#000;">${esc(o.deliveryFrom)} – ${esc(o.deliveryTo)}</div>
      <div style="font-size:15px;color:#777;">Ships within 1–3 business days. You'll get a tracking link when it ships.</div>
    </td>
    <td valign="top" width="50%" style="font-family:${FONT};">
      <div style="font-size:16px;color:#777;">Shipping to</div>
      <div style="margin-top:4px;font-size:17px;line-height:1.5;color:#000;">${addrLines.map(esc).join("<br>") || "—"}</div>
    </td>
  </tr></table>
</td></tr>
<tr><td align="center" style="padding:28px 28px 6px;">
  <a href="${SITE}/track" style="display:inline-block;background:#000;background-image:linear-gradient(#000,#000);color:#fff;text-decoration:none;${TITLE}font-size:16px;text-transform:uppercase;letter-spacing:.04em;padding:15px 34px;border-radius:8px;">Track your order</a>
</td></tr>
<tr><td style="padding:26px 28px 8px;">
  <div style="border-top:1px solid #eee;padding-top:24px;${TITLE}font-size:21px;color:#000;">How did you hear about us?</div>
  <p style="margin:6px 0 16px;font-family:${FONT};font-size:16px;color:#777;">One tap. It helps a small brand a lot.</p>
  ${buttons}
</td></tr>
<tr><td style="padding:16px 28px 30px;font-family:${FONT};font-size:16px;line-height:1.6;color:#444;">
  Questions? Just reply to this email, or write to <a href="mailto:support@itflew.com" style="color:#000;">support@itflew.com</a>.
  <div style="margin-top:14px;color:#000;${TITLE}font-size:18px;">It Flew! Team</div>
</td></tr>
<tr><td align="center" bgcolor="#000000" style="background:#000;background-image:linear-gradient(#000,#000);padding:18px;font-family:${FONT};font-size:14px;color:#9a9a9a;">
  It Flew! · Stockholm, Sweden · <a href="https://www.instagram.com/itflewmagic" style="color:#9a9a9a;">@itflewmagic</a>
</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    `Thanks, ${first}. Your order is confirmed.`,
    "",
    `Order ${o.orderNumber}`,
    ...o.lines.map((l) => `${l.name} × ${l.qty} (${l.note}): ${money(l.amount)}`),
    o.discount > 0 ? `${o.discountLabel || "Discount"}: -${money(o.discount)}` : null,
    `${o.express ? "Express shipping" : "Shipping"}: ${o.shipping ? money(o.shipping) : "Free"}`,
    `Total paid: ${money(o.total)}`,
    "",
    `Arriving ${o.deliveryFrom} – ${o.deliveryTo} (${o.express ? "express" : "ships within 1–3 business days"}; tracking link sent when it ships)`,
    addrLines.length ? `Shipping to: ${addrLines.join(", ")}` : null,
    "",
    `Track your order: ${SITE}/track`,
    "",
    "How did you hear about us? One tap helps a lot:",
    ...o.heardLinks.map((b) => `- ${b.label}: ${b.url}`),
    "",
    "Questions? Reply to this email or write to support@itflew.com.",
    "It Flew! Team",
  ]
    .filter((l) => l !== null)
    .join("\n");

  return { subject, html, text };
}
