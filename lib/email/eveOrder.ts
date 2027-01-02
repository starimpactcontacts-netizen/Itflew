// Eveholm's order emails. Kept discreet: buyers' emails never say what was bought.
export type EveOrderMail = {
  ref?: string; amount?: number | string; model?: string; build?: string | null; delivery?: string | null; country?: string | null;
  currency?: string | null; name?: string | null; ship_to?: string | null; po_box?: boolean | null; full?: number | string | null; pay?: string | null;
  carrier?: string | null; tracking_number?: string | null; tracking_url?: string | null;
};

const esc = (s: unknown) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const FONT = "font-family:-apple-system,BlinkMacSystemFont,'Inter','Helvetica Neue',Arial,sans-serif;color:#111";

type Mail = { subject: string; title: string; body: string[]; rows: [string, string][]; button: [string, string]; note?: string };

function build(m: Mail) {
  const rows = m.rows.filter(([, v]) => v);
  const p = (t: string, s = "font-size:16px;line-height:1.55;margin:0 0 16px") => `<p style="${s}">${esc(t)}</p>`;
  return {
    subject: m.subject,
    html: `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head><body style="margin:0;background:#fff"><div style="max-width:480px;margin:0 auto;padding:40px 24px;${FONT}"><a href="https://eveholm.com" style="display:block;margin:0 0 30px -14px;color:#111;text-decoration:none;font-size:18px;font-weight:600"><img src="https://eveholm.com/email-logo.png" width="178" alt="Eveholm" style="display:block;border:0;width:178px;height:auto"></a><h1 style="font-size:26px;line-height:1.2;font-weight:600;letter-spacing:-.02em;margin:0 0 14px">${esc(m.title)}</h1>${m.body.map((t) => p(t)).join("")}<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:24px 0;border-top:1px solid #e3e3e5;font-size:15px;color:#111">${rows.map(([k, v]) => `<tr><td style="padding:12px 16px 12px 0;border-bottom:1px solid #e3e3e5;color:#666;white-space:nowrap">${esc(k)}</td><td align="right" style="padding:12px 0;border-bottom:1px solid #e3e3e5;word-break:break-word">${esc(v)}</td></tr>`).join("")}</table><a href="${esc(m.button[1])}" style="display:block;background:#111;color:#fff;text-align:center;text-decoration:none;font-size:16px;font-weight:500;padding:16px;border-radius:10px">${esc(m.button[0])}</a>${m.note ? p(m.note, "font-size:14px;line-height:1.55;color:#666;margin:24px 0 0") : ""}</div></body></html>`,
    text: [m.title, "", ...m.body, "", ...rows.map(([k, v]) => `${k}: ${v}`), "", `${m.button[0]}: ${m.button[1]}`, ...(m.note ? ["", m.note] : [])].join("\n"),
  };
}

export function eveAskEmail(o: EveOrderMail & { buyer: string; coin: string }) {
  return build({
    subject: `Crypto request: ${o.model}, ${o.coin}`,
    title: "Someone wants to pay with crypto",
    body: ["Reply to this email and it goes straight to them."],
    rows: [["Email", o.buyer], ["Coin", o.coin], ["Model", o.model || ""], ["Build", o.build || ""], ["Delivery", o.delivery === "air" ? "Air freight" : "Sea freight"], ["Total", `$${Number(o.amount || 0).toLocaleString("en-US")}`]],
    button: ["Reply", `mailto:${encodeURIComponent(o.buyer).replace("%40", "@")}?subject=${encodeURIComponent("Paying with crypto at Eveholm")}`],
    note: "Nothing is paid yet, and no order has been made.",
  });
}

export function eveOrderEmail(kind: string, o: EveOrderMail) {
  if (!o.ref || !/^EH\d{6}$/.test(o.ref)) return null;
  const amount = `${Number(o.amount || 0).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USDT`;
  const air = o.delivery === "air";
  const track = "https://eveholm.com/#track";
  const help = "Questions? Just reply to this email.";
  if (kind === "order_new") return build({
    subject: `New USDT order ${o.ref}: ${amount}`,
    title: "New USDT order",
    body: [`Look for exactly ${amount} in your Solana wallet. When it's there, mark the order paid in the admin and the buyer gets an email.`],
    rows: [["Order", o.ref], ["Amount", amount], ["Model", [o.model, o.build].filter(Boolean).join(", ")], ["Delivery", air ? "Air freight" : "Sea freight"], ["Country", o.country || ""]],
    button: ["Open the admin", "https://eveholm.com/admin"],
    note: "This order isn't paid until the USDT arrives. Don't ship before then.",
  });
  if (kind === "order_paid") return build({
    subject: `Payment received for order ${o.ref}`,
    title: "We received your payment",
    body: ["Thank you. Your order is confirmed and we're getting it ready. We'll email you the tracking as soon as it ships. Customized orders can take longer than stated due to production time."],
    rows: [["Order", o.ref], ["Paid", amount], ["Delivery", air ? "Air freight, 2–3 weeks" : "Sea freight, 3–4 weeks"]],
    button: ["Track your order", track],
    note: `It comes in one plain, unmarked box. ${help}`,
  });
  const cur = /^[a-z]{3}$/i.test(o.currency || "") ? o.currency!.toUpperCase() : "USD";
  const cash = (n: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: cur }).format(n);
  const first = (o.name || "").trim().split(/\s+/)[0];
  if (kind === "order_reserved") {
    const full = Number(o.full || 0), paid = Number(o.amount || 0);
    const pay = /^pi_[A-Za-z0-9]{10,60}$/.test(o.pay || "") ? `https://eveholm.com/checkout?reserved=${o.pay}` : "";
    return build({
      subject: `Your Eveholm reservation ${o.ref}`,
      title: first ? `You're reserved, ${first}` : "You're reserved",
      body: ["Your spot and today's price are held for you. Take the time you need, and pay the rest whenever you're ready."],
      rows: [["Order", o.ref], ["Reserved with", cash(paid)], ...(full > paid ? [["Locked price", cash(full)], ["Left to pay", cash(full - paid)]] as [string, string][] : [])],
      button: pay ? ["Pay the rest", pay] : ["Email us to pay the rest", `mailto:hello@eveholm.com?subject=${encodeURIComponent(`Reservation ${o.ref}`)}`],
      note: `Keep this email, the button above is how you finish your order. You can still change your options then, and you choose delivery. Changed your mind? Reply before you pay the rest and we refund the ${cash(paid)}. Your card statement shows it as IT FLEW!`,
    });
  }
  if (kind === "order_card") {
    return build({
      subject: `Your Eveholm order ${o.ref}`,
      title: first ? `Thank you, ${first}` : "Thank you for your order",
      body: [
        "Your payment went through and your order is confirmed. We'll email you the tracking as soon as it ships. Customized orders can take longer than stated due to production time.",
        ...(o.po_box ? ["We noticed the delivery address is a PO Box. Do you need it sent there, or is there a street address we could use? We'd prefer a street address, since the box is quite large and it makes delivery much easier. Just reply to this email."] : []),
      ],
      rows: [["Order", o.ref], ["Paid", cash(Number(o.amount || 0))], ["Delivery", air ? "Air freight, 2–3 weeks" : "Sea freight, 3–4 weeks"], ["Deliver to", o.ship_to || ""]],
      button: ["Track your order", track],
      note: `It comes in one plain, unmarked box, and IT FLEW! is all your card statement shows. ${help}`,
    });
  }
  if (kind === "order_shipped" && o.tracking_number) {
    const link = /^https:\/\//.test(o.tracking_url || "") ? o.tracking_url! : track;
    return build({
      subject: `Order ${o.ref} is on its way`,
      title: "Your order is on its way",
      body: ["Here is your tracking. It can take a few days before the carrier shows the first update."],
      rows: [["Order", o.ref], ["Carrier", o.carrier || ""], ["Tracking number", o.tracking_number]],
      button: ["Track your order", link],
      note: `It comes in one plain, unmarked box. ${help}`,
    });
  }
  return null;
}
