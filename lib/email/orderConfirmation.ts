// Order confirmation email (HTML + plain text). A pure function, so it can be previewed and sent from anywhere.
export type ConfirmationInput = {
  orderNumber: string;
  name?: string | null;
  quantity: number;
  subtotal: number; // cents
  discount: number; // cents
  discountLabel?: string | null;
  shipping: number; // cents
  total: number; // cents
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
const money = (c: number) => `$${(c / 100).toFixed(2)}`;
const ESC: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" };
const esc = (s: string) => s.replace(/[&<>"]/g, (ch) => ESC[ch]);

export function orderConfirmationEmail(o: ConfirmationInput) {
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
  const subject = `Order confirmed ✨ ${o.orderNumber}`;

  const row = (l: string, r: string, strong = false) =>
    `<tr><td style="padding:6px 0;font-size:15px;color:${strong ? "#000" : "#555"};${strong ? "font-weight:bold;" : ""}">${l}</td>` +
    `<td align="right" style="padding:6px 0;font-size:15px;color:#000;${strong ? "font-weight:bold;" : ""}">${r}</td></tr>`;

  const buttons = o.heardLinks
    .map(
      (b) =>
        `<a href="${esc(b.url)}" style="display:inline-block;margin:0 6px 10px 0;padding:10px 16px;border:1px solid #000;border-radius:999px;color:#000;text-decoration:none;font-size:14px;font-family:Arial,sans-serif;">${esc(b.label)}</a>`
    )
    .join("");

  const html = `<!doctype html><html><body style="margin:0;padding:0;background:#f2f2f2;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f2f2f2;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:12px;overflow:hidden;font-family:Georgia,'Times New Roman',serif;color:#000;">
<tr><td style="background:#000;padding:28px 28px 22px;">
  <div style="font-size:28px;letter-spacing:1px;color:#fff;">IT FLEW!</div>
  <div style="margin-top:26px;font-family:Arial,sans-serif;font-size:12px;letter-spacing:2px;color:#bdbdbd;">ORDER CONFIRMED</div>
</td></tr>
<tr><td style="padding:30px 28px 6px;">
  <div style="font-size:26px;line-height:1.25;">Thanks, ${esc(first)}! Your order is in.</div>
  <p style="margin:14px 0 0;font-size:16px;line-height:1.6;color:#333;">We're getting your Levitation Pod ready to ship. You'll get another email with your tracking link as soon as it's on its way.</p>
</td></tr>
<tr><td style="padding:22px 28px 0;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border:1px solid #e6e6e6;border-radius:10px;"><tr><td style="padding:16px 18px;">
    <div style="font-family:Arial,sans-serif;font-size:12px;letter-spacing:1.5px;color:#777;">ORDER ${esc(o.orderNumber)}</div>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-top:10px;font-family:Arial,sans-serif;">
      ${row(`Levitation Pod × ${o.quantity}`, money(o.subtotal))}
      ${o.discount > 0 ? row(esc(o.discountLabel || "Discount"), `−${money(o.discount)}`) : ""}
      ${row("Shipping", money(o.shipping))}
      <tr><td colspan="2" style="border-top:1px solid #eee;padding-top:4px;"></td></tr>
      ${row("Total paid", money(o.total), true)}
    </table>
  </td></tr></table>
</td></tr>
<tr><td style="padding:18px 28px 0;font-family:Arial,sans-serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>
    <td valign="top" width="50%" style="padding-right:10px;">
      <div style="font-size:12px;letter-spacing:1.5px;color:#777;">ARRIVING</div>
      <div style="margin-top:6px;font-size:15px;line-height:1.5;color:#000;">${esc(o.deliveryFrom)} – ${esc(o.deliveryTo)}</div>
      <div style="font-size:13px;color:#777;">Ships within 48 hours</div>
    </td>
    <td valign="top" width="50%">
      <div style="font-size:12px;letter-spacing:1.5px;color:#777;">SHIPPING TO</div>
      <div style="margin-top:6px;font-size:15px;line-height:1.5;color:#000;">${addrLines.map(esc).join("<br>") || "—"}</div>
    </td>
  </tr></table>
</td></tr>
<tr><td align="center" style="padding:26px 28px 6px;">
  <a href="${SITE}/track" style="display:inline-block;background:#000;color:#fff;text-decoration:none;font-family:Arial,sans-serif;font-size:15px;padding:14px 28px;border-radius:8px;">Track your order</a>
</td></tr>
<tr><td style="padding:24px 28px 8px;">
  <div style="border-top:1px solid #eee;padding-top:22px;font-size:19px;">Quick one: how did you hear about us?</div>
  <p style="margin:6px 0 14px;font-family:Arial,sans-serif;font-size:14px;color:#777;">One tap. It helps a small brand a lot.</p>
  ${buttons}
</td></tr>
<tr><td style="padding:14px 28px 28px;font-family:Arial,sans-serif;font-size:14px;line-height:1.6;color:#555;">
  Questions? Just reply to this email, or write to <a href="mailto:support@itflew.com" style="color:#000;">support@itflew.com</a>. We answer every message ourselves.
</td></tr>
<tr><td align="center" style="background:#000;padding:18px;font-family:Arial,sans-serif;font-size:12px;color:#9a9a9a;">
  It Flew! · Stockholm, Sweden · <a href="https://www.instagram.com/itflewmagic" style="color:#9a9a9a;">@itflewmagic</a>
</td></tr>
</table></td></tr></table></body></html>`;

  const text = [
    `Thanks, ${first}! Your order is in.`,
    "",
    `Order ${o.orderNumber}`,
    `Levitation Pod × ${o.quantity}: ${money(o.subtotal)}`,
    o.discount > 0 ? `${o.discountLabel || "Discount"}: -${money(o.discount)}` : null,
    `Shipping: ${money(o.shipping)}`,
    `Total paid: ${money(o.total)}`,
    "",
    `Arriving ${o.deliveryFrom} – ${o.deliveryTo} (ships within 48 hours)`,
    addrLines.length ? `Shipping to: ${addrLines.join(", ")}` : null,
    "",
    `Track your order: ${SITE}/track`,
    "",
    "How did you hear about us? One tap helps a lot:",
    ...o.heardLinks.map((b) => `- ${b.label}: ${b.url}`),
    "",
    "Questions? Reply to this email or write to support@itflew.com.",
    "It Flew! · Stockholm, Sweden",
  ]
    .filter((l) => l !== null)
    .join("\n");

  return { subject, html, text };
}
