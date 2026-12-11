import type { Metadata } from "next";
import { fmtMinor } from "@/lib/currency";
import { requireAdmin } from "@/lib/admin/session";
import { loadOrders, loadSupport, waitlistCount, type Order } from "@/lib/admin/orders";
import { logout, markPayoutPaid, sendConfirmation, sendReviewRequest, updateOrder } from "./actions";
import { HEARD_OPTIONS, heardLabel } from "@/lib/email/heard";
import { itemsLabel } from "@/lib/cart";
import { admin } from "@/lib/supabase/admin";

export const metadata: Metadata = { title: "Admin", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

const TZ = "Europe/Stockholm";
const money = (c: number, cur = "USD") => fmtMinor(c, cur);
// Revenue per currency, e.g. "$120.00 · 499 kr"
const moneyMix = (by: Record<string, number>) => Object.entries(by).map(([c, v]) => money(v, c)).join(" · ") || money(0);
const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { timeZone: TZ, day: "numeric", month: "short", year: "numeric" });
const time = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });
const LABEL: Record<string, string> = { processing: "To ship", shipped: "Shipped", out_for_delivery: "Out for delivery", delivered: "Delivered", cancelled: "Cancelled" };
const CARRIERS = ["", "USPS", "UPS", "FedEx", "DHL", "PostNord", "YunExpress", "Other"];

function stats(orders: Order[], sinceMs: number) {
  const list = orders.filter((o) => o.status !== "cancelled" && Date.now() - new Date(o.created_at).getTime() < sinceMs);
  const revenue: Record<string, number> = {};
  for (const o of list) { const c = (o.currency || "usd").toUpperCase(); revenue[c] = (revenue[c] || 0) + (o.amount_total || 0); }
  return { revenue, orders: list.length, pods: list.reduce((s, o) => s + (o.quantity || 1), 0) };
}

// Midnight today in Stockholm, as a Date.
function todayStart() {
  const now = new Date();
  const local = new Date(now.toLocaleString("en-US", { timeZone: TZ }));
  return new Date(now.getTime() - (local.getTime() - new Date(local.toDateString()).getTime()));
}

type Funnel = { visitors: number; product: number; cart: number; checkout: number; mobile: number; orders: number };
const TRACK_START = new Date("2026-12-11T03:50:00Z"); // when visit counting went live
async function funnel(from: Date, orders: Order[]): Promise<Funnel> {
  const since = from < TRACK_START ? TRACK_START : from; // never compare orders against days with no visit data
  const { data } = await admin().rpc("site_funnel", { p_since: since.toISOString() });
  const f = (Array.isArray(data) ? data[0] : data) ?? {};
  const n = (v: unknown) => Number(v ?? 0);
  const paid = orders.filter((o) => o.status !== "cancelled" && !o.order_number?.startsWith("TEST") && new Date(o.created_at) >= since).length;
  return { visitors: n(f.visitors), product: n(f.product), cart: n(f.cart), checkout: n(f.checkout), mobile: n(f.mobile), orders: paid };
}
const pct = (a: number, b: number) => (b ? `${((a / b) * 100).toFixed(a / b < 0.1 ? 1 : 0)}%` : "–");

function address(o: Order) {
  const a = o.shipping?.address;
  if (!a) return null;
  return [a.line1, a.line2, [a.postal_code, a.city].filter(Boolean).join(" "), a.state, a.country].filter(Boolean).join(", ");
}

export default async function AdminPage() {
  const me = await requireAdmin();
  const [{ orders, stripeOk, backfilled }, support, waitlist, affiliates] = await Promise.all([loadOrders(), loadSupport(), waitlistCount(), admin().from("affiliates").select("code,name,email,payout,handle,status,created_at").order("created_at", { ascending: false }).then((r) => r.data ?? [], () => [])]);
  const week = new Date(Date.now() - 7 * 864e5);
  const [fToday, fWeek, srcs, ctry] = await Promise.all([
    funnel(todayStart(), orders), funnel(week, orders),
    admin().rpc("site_top", { p_since: week.toISOString(), p_col: "ref" }).then((r) => (r.data ?? []) as { label: string; visitors: number }[], () => []),
    admin().rpc("site_top", { p_since: week.toISOString(), p_col: "country" }).then((r) => (r.data ?? []) as { label: string; visitors: number }[], () => []),
  ]);
  const linkOpens: Record<string, number> = {};
  await admin().from("partner_link_opens").select("code").gte("created_at", new Date(Date.now() - 30 * 864e5).toISOString()).limit(10000)
    .then((r) => { for (const x of (r.data ?? []) as { code: string }[]) linkOpens[x.code] = (linkOpens[x.code] || 0) + 1; }, () => {});
  const { data: payoutReqs } = await admin().from("partner_payouts").select("id,code,amounts,paypal,status,created_at").eq("status", "requested").order("created_at");
  const affStats = (code: string) => {
    const list = orders.filter((o) => o.affiliate_code === code && o.status !== "cancelled");
    const owed: Record<string, number> = {};
    for (const o of list) { const c = (o.currency || "usd").toUpperCase(); owed[c] = (owed[c] || 0) + (o.affiliate_commission || 0); }
    return { count: list.length, owed };
  };
  const startOfToday = (() => {
    const now = new Date();
    const local = new Date(now.toLocaleString("en-US", { timeZone: TZ }));
    return now.getTime() - (local.getHours() * 3600 + local.getMinutes() * 60 + local.getSeconds()) * 1000;
  })();
  const cards = [
    ["Today", stats(orders, Date.now() - startOfToday)],
    ["Last 7 days", stats(orders, 7 * 864e5)],
    ["Last 30 days", stats(orders, 30 * 864e5)],
    ["All time", stats(orders, Infinity)],
  ] as const;
  const toShip = orders.filter((o) => o.status === "processing");
  const heard = HEARD_OPTIONS.map(([k, l]) => [l, orders.filter((o) => o.heard_from === k).length] as const).filter(([, n]) => n > 0);
  const heardTotal = heard.reduce((s, [, n]) => s + n, 0);
  const overdue = toShip.filter((o) => Date.now() - new Date(o.created_at).getTime() > 48 * 3600e3);

  return (
    <main className="ad">
      <header className="ad-top">
        <p className="ad-brand">IT FLEW! <span>Admin</span></p>
        <form action={logout}><button className="ad-link">Sign out</button></form>
      </header>

      {!stripeOk && <p className="ad-warn">Couldn&apos;t reach Stripe just now, so this list only shows orders saved on the site. Refresh in a minute.</p>}
      {backfilled > 0 && <p className="ad-note">Recovered {backfilled} paid {backfilled === 1 ? "order" : "orders"} from Stripe that hadn&apos;t been saved yet.</p>}

      <section className="ad-stats">
        {cards.map(([label, s]) => (
          <div key={label} className="ad-stat">
            <p>{label}</p>
            <strong>{moneyMix(s.revenue)}</strong>
            <span>{s.orders} {s.orders === 1 ? "order" : "orders"} · {s.pods} {s.pods === 1 ? "unit" : "units"}</span>
          </div>
        ))}
      </section>

      <section className="ad-strip">
        <div><strong>{toShip.length}</strong><span>to ship</span></div>
        <div className={overdue.length ? "late" : ""}><strong>{overdue.length}</strong><span>past 48 hours</span></div>
        <div><strong>{waitlist}</strong><span>on the email list</span></div>
      </section>

      <section className="ad-sec">
        <h2>Visitors &amp; conversion</h2>
        <p className="ad-small">Counting started December 11, 2026. Your own devices aren&apos;t counted once they&apos;ve opened this admin page. Bots are left out.</p>
        <table className="ad-funnel">
          <thead><tr><th></th><th>Today</th><th>Last 7 days</th></tr></thead>
          <tbody>
            <tr><td>Visitors</td><td>{fToday.visitors}</td><td>{fWeek.visitors}</td></tr>
            <tr><td>Viewed a product</td><td>{fToday.product} <em>{pct(fToday.product, fToday.visitors)}</em></td><td>{fWeek.product} <em>{pct(fWeek.product, fWeek.visitors)}</em></td></tr>
            <tr><td>Added to cart</td><td>{fToday.cart} <em>{pct(fToday.cart, fToday.visitors)}</em></td><td>{fWeek.cart} <em>{pct(fWeek.cart, fWeek.visitors)}</em></td></tr>
            <tr><td>Reached checkout</td><td>{fToday.checkout} <em>{pct(fToday.checkout, fToday.visitors)}</em></td><td>{fWeek.checkout} <em>{pct(fWeek.checkout, fWeek.visitors)}</em></td></tr>
            <tr><td>Ordered</td><td>{fToday.orders}</td><td>{fWeek.orders}</td></tr>
            <tr className="ad-conv"><td>Conversion rate</td><td>{pct(fToday.orders, fToday.visitors)}</td><td>{pct(fWeek.orders, fWeek.visitors)}</td></tr>
          </tbody>
        </table>
        <p className="ad-small">On phones: {pct(fWeek.mobile, fWeek.visitors)} of visitors this week. Online shops usually convert 1–3% of visitors.</p>
        {(srcs.length > 0 || ctry.length > 0) && (
          <div className="ad-tops">
            <div><h3>Came from (7 days)</h3><ul>{srcs.map((r) => <li key={r.label}><span>{r.label}</span><strong>{r.visitors}</strong></li>)}</ul></div>
            <div><h3>Countries (7 days)</h3><ul>{ctry.map((r) => <li key={r.label}><span>{r.label}</span><strong>{r.visitors}</strong></li>)}</ul></div>
          </div>
        )}
      </section>

      <section className="ad-sec">
        <h2>How buyers found you</h2>
        {heardTotal === 0 ? (
          <p className="ad-empty">No answers yet. Buyers can answer with one tap in their order confirmation email.</p>
        ) : (
          <ul className="ad-heard">
            {heard.map(([l, n]) => (
              <li key={l}><span>{l}</span><span className="ad-heard-bar"><i style={{ width: `${(n / heardTotal) * 100}%` }} /></span><strong>{n}</strong></li>
            ))}
          </ul>
        )}
      </section>

      <section className="ad-sec">
        <h2>Orders</h2>
        {orders.length === 0 && <p className="ad-empty">No orders yet.</p>}
        <ul className="ad-orders">
          {orders.map((o) => {
            const late = o.status === "processing" && Date.now() - new Date(o.created_at).getTime() > 48 * 3600e3;
            return (
              <li key={o.payment_intent}>
                <details open={o.status === "processing"}>
                  <summary>
                    <span className="ad-on">{o.order_number}{o.shipping_method === "express" && <b className="ad-x">Express</b>}</span>
                    <span className="ad-who">{o.shipping?.name || o.email || "Customer"}</span>
                    <span className="ad-amt">{money(o.amount_total, o.currency)}</span>
                    <span className={`ad-pill s-${o.status}${late ? " late" : ""}`}>{late ? "Overdue" : LABEL[o.status] ?? o.status}</span>
                    <span className="ad-date">{day(o.created_at)} · {time(o.created_at)}</span>
                  </summary>
                  <div className="ad-body">
                    <dl>
                      <div><dt>Email</dt><dd>{o.email ? <a href={`mailto:${o.email}`}>{o.email}</a> : "—"}</dd></div>
                      <div><dt>Ship to</dt><dd>{o.shipping?.name ? <>{o.shipping.name}<br /></> : null}{address(o) ?? "—"}</dd></div>
                      {o.shipping?.phone && <div><dt>Phone</dt><dd>{o.shipping.phone}</dd></div>}
                      <div><dt>Shipping</dt><dd>{o.shipping_method === "express" ? <strong>EXPRESS · deliver in 3–5 business days</strong> : "Standard"}{o.shipping_amount != null ? ` · ${o.shipping_amount ? money(o.shipping_amount, o.currency) : "free"}` : ""}</dd></div>
                      <div><dt>Items</dt><dd>{itemsLabel(o.items ?? { "fly-thread": o.quantity || 1 })}</dd></div>
                      <div><dt>Found us</dt><dd>{heardLabel(o.heard_from) ?? "—"}</dd></div>
                      <div><dt>Payment</dt><dd><a href={`https://dashboard.stripe.com/payments/${o.payment_intent}`} target="_blank" rel="noopener noreferrer">View in Stripe</a></dd></div>
                      {o.tracking_number && (
                        <div><dt>Tracking</dt><dd>{o.carrier ? `${o.carrier} · ` : ""}{o.tracking_url ? <a href={o.tracking_url} target="_blank" rel="noopener noreferrer">{o.tracking_number}</a> : o.tracking_number}</dd></div>
                      )}
                      {o.shipped_at && <div><dt>Shipped</dt><dd>{day(o.shipped_at)}</dd></div>}
                    </dl>
                    <form action={sendConfirmation} className="ad-confirm">
                      <input type="hidden" name="payment_intent" value={o.payment_intent} />
                      {o.confirmation_sent_at ? (
                        <p>Order confirmation sent {day(o.confirmation_sent_at)}. <button className="ad-link-dark">Send again</button></p>
                      ) : (
                        <button className="ad-btn ad-btn-line">Send order confirmation</button>
                      )}
                    </form>
                    {(o.status === "delivered" || o.status === "shipped" || o.status === "out_for_delivery") && (
                      <form action={sendReviewRequest} className="ad-confirm">
                        <input type="hidden" name="payment_intent" value={o.payment_intent} />
                        {o.review_requested_at ? (
                          <p>Review request sent {day(o.review_requested_at)}. <button className="ad-link-dark">Send again</button></p>
                        ) : (
                          <button className="ad-btn ad-btn-line">Ask for a review</button>
                        )}
                      </form>
                    )}
                    <form action={updateOrder} className="ad-ship">
                      <input type="hidden" name="payment_intent" value={o.payment_intent} />
                      <label><span>Customer name</span><input name="name" defaultValue={o.shipping?.name ?? ""} autoComplete="off" /></label>
                      <label><span>Status</span>
                        <select name="status" defaultValue={o.status === "processing" ? "shipped" : o.status}>
                          {Object.entries(LABEL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                        </select>
                      </label>
                      <label><span>Carrier</span>
                        <select name="carrier" defaultValue={o.carrier ?? ""}>
                          {CARRIERS.map((c) => <option key={c} value={c}>{c || "Choose…"}</option>)}
                        </select>
                      </label>
                      <label><span>Tracking number</span><input name="tracking_number" defaultValue={o.tracking_number ?? ""} autoComplete="off" /></label>
                      <label><span>Tracking link (optional)</span><input name="tracking_url" type="url" defaultValue={o.tracking_url ?? ""} placeholder="https://…" /></label>
                      <button className="ad-btn">Save</button>
                    </form>
                  </div>
                </details>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="ad-sec">
        <h2>Partners ({affiliates.length})</h2>
        {(payoutReqs ?? []).length > 0 && (
          <ul className="ad-msgs" style={{ marginBottom: 14 }}>
            {(payoutReqs ?? []).map((r) => (
              <li key={r.id}>
                <p className="ad-msg-top"><strong>Payout request · {r.code}</strong><span>{day(r.created_at)}</span></p>
                <p className="ad-msg">Send {moneyMix(r.amounts as Record<string, number>)} by PayPal to {r.paypal}</p>
                <form action={markPayoutPaid}><input type="hidden" name="id" value={r.id} /><button className="ad-btn" style={{ marginTop: 10, height: 40, padding: "0 16px" }}>Mark paid</button></form>
              </li>
            ))}
          </ul>
        )}
        {affiliates.length === 0 && <p className="ad-empty">No partners yet. Sign-ups at itflew.com/partners show here.</p>}
        <ul className="ad-msgs">
          {affiliates.map((a) => {
            const s = affStats(a.code);
            return (
              <li key={a.code}>
                <p className="ad-msg-top"><strong>{a.name} · {a.code}{a.status !== "active" ? " (paused)" : ""}</strong><span>Joined {day(a.created_at)}</span></p>
                <p className="ad-msg">{linkOpens[a.code] ?? 0} link opens (30 days) · {s.count} orders · commission {moneyMix(s.owed)}{"\n"}Pay to PayPal: {a.payout || "not set yet"}{"\n"}<a href={`mailto:${a.email}`}>{a.email}</a>{a.handle ? ` · ${a.handle}` : ""}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="ad-sec">
        <h2>Support messages</h2>
        {support.length === 0 && <p className="ad-empty">No messages yet.</p>}
        <ul className="ad-msgs">
          {support.map((m) => (
            <li key={m.id}>
              <p className="ad-msg-top"><a href={`mailto:${m.email}`}>{m.email}</a><span>{day(m.created_at)} · {time(m.created_at)}</span></p>
              {m.topic && <p className="ad-topic">{m.topic}</p>}
              <p className="ad-msg">{m.message}</p>
            </li>
          ))}
        </ul>
      </section>

      <p className="ad-foot">Signed in as {me}</p>
    </main>
  );
}
