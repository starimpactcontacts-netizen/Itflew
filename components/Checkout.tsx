"use client";

import Link from "next/link";
import { useDelivery } from "./useDelivery";
import { useCallback, useEffect, useRef, useState } from "react";
import { loadStripe, type Stripe as StripeJs, type StripeElements } from "@stripe/stripe-js";
import {
  AddressElement,
  Elements,
  ExpressCheckoutElement,
  PaymentElement,
  useElements,
  useStripe,
} from "@stripe/react-stripe-js";
import { useCart } from "./CartProvider";
import { CATALOG } from "@/lib/products";
import { fmtMinor, unitPrice, asCur } from "@/lib/currency";
import { readCurrency } from "@/lib/useCurrency";
import { encodeItems, type CartItems } from "@/lib/cart";

type Intent = {
  id: string;
  clientSecret: string;
  publishableKey: string;
  orderNumber: string;
  qty: number;
  items?: CartItems;
  subtotal: number;
  discount: number;
  discountPercent?: number;
  discountKind?: "promo" | "welcome" | null;
  shipping: number;
  shippingMethod?: "standard" | "express";
  shipOptions?: { standard: number; express: number };
  shipFees?: { standard: number; express: number };
  total: number;
  currency?: string;
  welcome: boolean;
  promo?: string | null;
  promoError?: string | null;
  partner?: string | null;
  share?: boolean;
  error?: string;
};

let INTENT_CUR = "USD";
const money = (cents: number) => <span translate="no">{fmtMinor(cents, INTENT_CUR)}</span>;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const appearance = {
  theme: "stripe" as const,
  variables: {
    colorPrimary: "#33353a",
    colorText: "#222222",
    colorTextSecondary: "#777777",
    colorDanger: "#b22423",
    borderRadius: "8px",
    fontFamily: "-apple-system, 'Helvetica Neue', Arial, sans-serif",
    spacingUnit: "4px",
  },
};

async function callIntent(body: object): Promise<Intent> {
  const r = await fetch("/api/checkout/intent", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
  return r.json();
}

export default function Checkout() {
  const { qty, items } = useCart();
  const [intent, setIntent] = useState<Intent | null>(null);
  const [stripeP, setStripeP] = useState<Promise<StripeJs | null> | null>(null);
  const [failed, setFailed] = useState("");
  const started = useRef(false);

  useEffect(() => {
    if (qty < 1 || started.current) return;
    started.current = true;
    callIntent({ items, currency: readCurrency() }).then(async (i) => {
      if ((i as unknown as { hosted?: boolean }).hosted) {
        const r = await fetch("/api/checkout/session", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ items, currency: readCurrency() }) });
        const d = (await r.json()) as { url?: string; error?: string };
        if (d.url) return window.location.assign(d.url);
        return setFailed(d.error ?? "Checkout is unavailable right now.");
      }
      if (i.error || !i.clientSecret || !i.publishableKey) return setFailed(i.error ?? "Checkout is unavailable right now.");
      setIntent(i);
      setStripeP(loadStripe(i.publishableKey));
    }, () => setFailed("Checkout is unavailable right now."));
  }, [qty]); // eslint-disable-line react-hooks/exhaustive-deps

  if (qty < 1 && !intent)
    return (
      <div className="co-empty">
        <p>Your bag is empty.</p>
        <Link href="/#now-showing" className="co-primary"><span>Shop It Flew!</span><span>›</span></Link>
      </div>
    );
  if (failed) return <p className="co-error" role="alert">{failed}</p>;
  if (!intent || !stripeP) return <p className="co-loading">Preparing secure checkout…</p>;

  return (
    <Elements stripe={stripeP} options={{ clientSecret: intent.clientSecret, appearance }}>
      <Form intent={intent} setIntent={setIntent} />
    </Elements>
  );
}


function PayMarks() {
  return (
    <div className="co-marks" aria-label="Accepted payment methods">
      <span className="pm pm-apple"><svg viewBox="0 0 24 24" width="17" height="17" fill="currentColor" aria-hidden><path d="M16.4 12.6c0-2.4 2-3.6 2.1-3.7-1.2-1.7-3-1.9-3.6-2-1.5-.2-3 .9-3.8.9-.8 0-2-.9-3.3-.8-1.7 0-3.3 1-4.2 2.5-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.6 1.3-.1 1.8-.8 3.3-.8 1.6 0 2 .8 3.3.8 1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9 0 0-2.8-1-2.8-4.3zM13.9 5.3c.7-.8 1.2-2 1.1-3.2-1 0-2.3.7-3 1.5-.7.8-1.3 2-1.1 3.1 1.1.1 2.3-.6 3-1.4z" /></svg>Pay</span>
      <span className="pm pm-visa co-visa">VISA</span>
      <span className="pm pm-mc co-mc" aria-label="Mastercard"><i /><i /></span>
      <span className="pm co-amex">AM<br />EX</span>
      <span className="pm co-disc">DISC<b>●</b>VER</span>
      <span className="pm co-klarna">Klarna.</span>
    </div>
  );
}

function Acc({ icon, title, open, children }: { icon: React.ReactNode; title: string; open?: boolean; children: React.ReactNode }) {
  return (
    <details className="co-acc" open={open}>
      <summary>
        {icon}
        <span>{title}</span>
        <svg className="co-chev" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M5 9l7 7 7-7" /></svg>
      </summary>
      <div className="co-acc-body">{children}</div>
    </details>
  );
}

function Form({ intent, setIntent }: { intent: Intent; setIntent: (i: Intent) => void }) {
  const stripe = useStripe();
  const elements = useElements();
  const { qty, items, setItem } = useCart();
  INTENT_CUR = (intent.currency || "usd").toUpperCase();
  const [step, setStep] = useState<"review" | "details">("review");
  const delivery = useDelivery();
  const [editQty, setEditQty] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [codeOpen, setCodeOpen] = useState(false);
  const [codeMsg, setCodeMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState("");
  const [expressReady, setExpressReady] = useState(false);
  const top = useRef<HTMLDivElement>(null);
  const shipMethod = intent.shippingMethod ?? "standard";
  const express = shipMethod === "express";
  const opts = intent.shipOptions ?? { standard: intent.shipping, express: intent.shipping };
  // Fees without a partner code (a code makes standard free and takes the standard fee off express).
  const stdFee = intent.shipFees?.standard ?? opts.standard;
  const expFee = intent.shipFees?.express ?? opts.express;
  const standardRate = { id: "standard", displayName: "Standard shipping (7–15 business days)", amount: opts.standard, deliveryEstimate: { minimum: { unit: "business_day" as const, value: 7 }, maximum: { unit: "business_day" as const, value: 15 } } };
  const expressRate = { id: "express", displayName: "Express shipping (3–5 business days)", amount: opts.express, deliveryEstimate: { minimum: { unit: "business_day" as const, value: 3 }, maximum: { unit: "business_day" as const, value: 5 } } };

  const refresh = useCallback(
    async (next: { items?: CartItems; email?: string; promo?: string; ship?: "standard" | "express"; share?: boolean }) => {
      const promo = next.promo ?? intent.promo ?? intent.partner ?? "";
      const shipping = next.ship ?? intent.shippingMethod ?? "standard";
      const share = next.share ?? intent.share ?? false;
      const i = await callIntent({ id: intent.id, items: next.items ?? items, email: next.email ?? email, promo, currency: intent.currency, shipping, share });
      if (i.error) return setMsg(i.error);
      setIntent({ ...intent, ...i, clientSecret: intent.clientSecret });
      await (elements as StripeElements | null)?.fetchUpdates();
      return i;
    },
    [intent, items, email, elements, setIntent]
  );

  useEffect(() => {
    if (qty >= 1 && encodeItems(items) !== encodeItems(intent.items ?? {})) refresh({ items });
  }, [items]); // eslint-disable-line react-hooks/exhaustive-deps

  // gift season: express is picked first while it still lands before Christmas
  const xmasPicked = useRef(false);
  useEffect(() => {
    if (!delivery.xmas || xmasPicked.current || intent.share) return;
    xmasPicked.current = true;
    if (shipMethod !== "express") refresh({ ship: "express" });
  }, [delivery.xmas]); // eslint-disable-line react-hooks/exhaustive-deps

  // third option: send It Flew! to a friend, standard shipping becomes free
  const [shareNote, setShareNote] = useState("");
  const shareForShipping = async () => {
    const url = "https://itflew.com/";
    const text = "Look at this, it makes things fly. It Flew!";
    let done = false;
    const canShare = typeof navigator !== "undefined" && "share" in navigator;
    if (canShare) {
      try { await navigator.share({ title: "It Flew!", text, url }); done = true; } catch { done = false; }
      if (!done) setShareNote("Share it with a friend to unlock free shipping.");
    } else {
      try { await navigator.clipboard.writeText(url); done = true; setShareNote("Link copied. Send it to a friend."); } catch { setShareNote("Copy itflew.com and send it to a friend."); }
    }
    if (done) { if (canShare) setShareNote("Thanks for sharing. Free shipping unlocked."); await refresh({ ship: "standard", share: true }); }
  };

  const returnUrl = () => `${window.location.origin}/checkout/success`;

  const pay = async () => {
    if (!stripe || !elements) return;
    if (!EMAIL.test(email)) return setMsg("Enter your email so we can send your receipt.");
    setBusy(true);
    setMsg("");
    const { error: submitError } = await elements.submit();
    if (submitError) {
      setBusy(false);
      return setMsg(submitError.message ?? "Check your details.");
    }
    await refresh({ email });
    const { error } = await stripe.confirmPayment({ elements, confirmParams: { return_url: returnUrl(), receipt_email: email } });
    setBusy(false);
    if (error) setMsg(error.message ?? "Payment failed. Try again.");
  };

  const go = (s: "review" | "details") => {
    setStep(s);
    setMsg("");
    requestAnimationFrame(() => top.current?.scrollIntoView({ behavior: "smooth", block: "start" }));
  };

  if (qty < 1)
    return (
      <div className="co-empty">
        <p>Your bag is empty.</p>
        <Link href="/#now-showing" className="co-primary"><span>Shop It Flew!</span><span>›</span></Link>
      </div>
    );

  const totals = (
    <dl className="co-totals">
      <div><dt>Subtotal</dt><dd>{money(intent.subtotal)}</dd></div>
      {intent.discount > 0 && (
        <div className="co-disc-row">
          <dt>{intent.discountKind === "promo" ? `Code ${intent.promo} (${intent.discountPercent}%)` : "Welcome offer (10%)"}</dt>
          <dd>−{money(intent.discount)}</dd>
        </div>
      )}
      <div><dt>{express ? "Express delivery" : "Delivery"}</dt><dd>{intent.shipping ? money(intent.shipping) : "Free"}</dd></div>
      {(intent.discount > 0 || intent.shipping > 0) && <div className="co-grand"><dt>Total</dt><dd>{money(intent.total)}</dd></div>}
    </dl>
  );

  return (
    <div className="co-wrap" ref={top}>
      {/* ORDER SUMMARY */}
      <section className="co-block">
        <div className="co-h">
          <h2>Order Summary</h2>
          <span>{qty} {qty === 1 ? "product" : "products"}</span>
        </div>
        {Object.entries(items).map(([slug, n]) => {
          const p = CATALOG[slug];
          if (!p) return null;
          return (
            <div className="co-item" key={slug}>
              <div className="co-item-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={p.image} alt={p.name} />
              </div>
              <div className="co-item-info">
                <p className="co-item-name" translate="no">{p.name}</p>
                <p className="co-item-sub">{p.bagNote(n)}</p>
                <p className="co-item-qty">
                  Qty: {n}{" "}
                  <button className="co-u" onClick={() => setEditQty(editQty === slug ? null : slug)}>{editQty === slug ? "done" : "edit"}</button>
                </p>
                {editQty === slug && (
                  <div className="co-qty-pick">
                    {[1, 2, 3, 4, 5].map((k) => (
                      <button key={k} className={k === n ? "on" : ""} onClick={() => { setItem(slug, k); setEditQty(null); }}>{k}</button>
                    ))}
                  </div>
                )}
                <div className="co-item-foot">
                  <button className="co-u co-muted" onClick={() => setItem(slug, 0)}>Remove</button>
                  <span>{money(Math.round(unitPrice(slug, asCur(INTENT_CUR)) * 100) * n)}</span>
                </div>
              </div>
            </div>
          );
        })}
      </section>

      {step === "review" ? (
        <section className="co-block">
          <h2 className="co-h2">Total</h2>
          {totals}
          <div className="co-promo">
            {intent.partner ? (
              <p className="co-ok">
                Partner code <span translate="no">{intent.partner}</span> applied: {express ? <>{money(stdFee)} off express</> : "free shipping"}.{" "}
                <button type="button" className="co-u co-muted" onClick={async () => { setCode(""); setCodeMsg(""); await refresh({ promo: "" }); }}>Remove</button>
              </p>
            ) : intent.promo ? (
              <p className="co-ok">
                Code {intent.promo} applied: {intent.discountPercent}% off.{" "}
                <button type="button" className="co-u co-muted" onClick={async () => { setCode(""); setCodeMsg(""); await refresh({ promo: "" }); }}>Remove</button>
              </p>
            ) : !codeOpen ? (
              <button type="button" className="co-u co-muted" onClick={() => setCodeOpen(true)}>Have a promo or partner code?</button>
            ) : (
              <form
                className="co-promo-row"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const c = code.trim().toUpperCase();
                  if (!c) return;
                  setCodeMsg("");
                  const i = await refresh({ promo: c });
                  if (i?.promoError) setCodeMsg(i.promoError);
                  else if (i && !i.partner && i.discountKind !== "promo") setCodeMsg("Your welcome offer is already the bigger discount.");
                }}
              >
                <input className="co-input" value={code} onChange={(e) => setCode(e.target.value)} placeholder="Promo or partner code" autoCapitalize="characters" autoComplete="off" aria-label="Promo or partner code" />
                <button className="co-apply">Apply</button>
              </form>
            )}
            {codeMsg && <p className="co-err">{codeMsg}</p>}
          </div>
          <fieldset className="co-ship">
            <legend>Delivery{delivery.place ? <> to <strong>{delivery.place}</strong></> : null}</legend>
            <label className={express ? "on" : ""}>
              <input type="radio" name="ship" checked={express} onChange={() => refresh({ ship: "express", share: false })} />
              <span className="co-ship-t">
                <strong>Express{delivery.xmas ? <em className="co-xmas">Before Christmas</em> : null}</strong>
                <span>Arrives {(delivery.expressRange ?? "in 3–5 business days").replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun), /g, "")}</span>
              </span>
              <span className="co-ship-p">{opts.express ? money(opts.express) : "Free"}</span>
            </label>
            <label className={!express && !intent.share ? "on" : ""}>
              <input type="radio" name="ship" checked={!express && !intent.share} onChange={() => refresh({ ship: "standard", share: false })} />
              <span className="co-ship-t"><strong>Standard</strong><span>Arrives {(delivery.range ?? "in 7–15 business days").replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun), /g, "")}</span></span>
              <span className="co-ship-p">{intent.share ? money(stdFee) : opts.standard ? money(opts.standard) : "Free"}</span>
            </label>
            {!intent.partner && (
              <label className={!express && intent.share ? "on" : ""}>
                <input type="radio" name="ship" checked={!express && !!intent.share} onChange={() => { if (!intent.share) shareForShipping(); else refresh({ ship: "standard", share: true }); }} />
                <span className="co-ship-t"><strong>Share with a friend</strong><span>{intent.share ? "Free standard shipping unlocked" : "Send It Flew! to a friend and standard shipping is free"}</span></span>
                <span className="co-ship-p">Free</span>
              </label>
            )}
            {shareNote && <p className="co-ship-hint">{shareNote}</p>}
          </fieldset>
          <button className="co-primary" onClick={() => go("details")}>
            <span>Continue to checkout</span>
            <span>{money(intent.total)}</span>
          </button>
          <div className={`co-express${expressReady ? "" : " hidden"}`}>
            <div className="co-or"><span>or pay with</span></div>
            <ExpressCheckoutElement
              options={{
                buttonHeight: 54,
                buttonType: { applePay: "plain", googlePay: "plain" },
                buttonTheme: { applePay: "white-outline", googlePay: "white" },
                paymentMethods: { applePay: "always", googlePay: "auto", link: "auto", paypal: "never", amazonPay: "never", klarna: "auto" },
                layout: { maxColumns: 1, overflow: "never" },
              }}
              onReady={(e) => setExpressReady(!!e.availablePaymentMethods)}
              onClick={({ resolve }) =>
                resolve({
                  emailRequired: true,
                  shippingAddressRequired: true,
                  shippingRates: (shipMethod === "express" || !intent.share ? [expressRate, standardRate] : [standardRate, expressRate]),
                })
              }
              onShippingRateChange={async (ev) => {
                await refresh({ ship: ev.shippingRate.id === "express" ? "express" : "standard" });
                ev.resolve();
              }}
              onConfirm={async (ev) => {
                if (!stripe || !elements) return;
                const mail = ev.billingDetails?.email ?? undefined;
                if (mail) await refresh({ email: mail });
                const sa = ev.shippingAddress;
                const { error } = await stripe.confirmPayment({
                  elements,
                  confirmParams: {
                    return_url: returnUrl(),
                    receipt_email: mail,
                    shipping: sa ? { name: sa.name, address: { ...sa.address, line2: sa.address.line2 ?? undefined } } : undefined,
                  },
                });
                if (error) setMsg(error.message ?? "Payment failed.");
              }}
            />
          </div>
          {msg && <p className="co-error" role="alert">{msg}</p>}
        </section>
      ) : (
        <>
          <section className="co-block">
            <div className="co-h">
              <h2>Contact</h2>
              <button className="co-u co-muted" onClick={() => go("review")}>Edit bag</button>
            </div>
            <div className="co-card">
              <input
                className="co-input"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="* Email address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onBlur={() => EMAIL.test(email) && refresh({ email })}
              />
              {intent.welcome && <p className="co-ok">Welcome offer applied: 10% off your first order.</p>}
            </div>
          </section>
          <section className="co-block">
            <h2 className="co-h2">Delivery</h2>
            <div className="co-card">
              <AddressElement options={{ mode: "shipping", fields: { phone: "never" } }} />
              <p className="co-note">{express ? "Express" : "Standard"} shipping{delivery.place ? ` to ${delivery.place}` : ""} {intent.shipping ? money(intent.shipping) : "free"} · arrives {(express ? delivery.expressRange : delivery.range) ?? (express ? "in 3–5 business days" : "in 7–15 business days")} · <button type="button" className="co-u co-muted" onClick={() => go("review")}>change</button></p>
            </div>
          </section>
          <section className="co-block">
            <h2 className="co-h2">Payment</h2>
            <div className="co-card">
              <PaymentElement options={{ layout: "tabs", wallets: { applePay: "never", googlePay: "never" } }} />
            </div>
          </section>
          <section className="co-block">
            <h2 className="co-h2">Total</h2>
            {totals}
            {msg && <p className="co-error" role="alert">{msg}</p>}
            <button className="co-primary" onClick={pay} disabled={busy || !stripe}>
              <span>{busy ? "Processing…" : "Pay now"}</span>
              <span>{money(intent.total)}</span>
            </button>
          </section>
        </>
      )}

      {/* HELP & SERVICES */}
      <section className="co-block">
        <h2 className="co-h2">Help &amp; Services</h2>
        <div className="co-help">
          <Acc
            open
            title="100% secure payment"
            icon={<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden><rect x="3" y="5" width="18" height="14" rx="1" /><path d="M3 10h18M6 15h5" /></svg>}
          >
            <PayMarks />
            <p>Your card details are encrypted and processed by Stripe. They never touch our servers.</p>
          </Acc>
          <Acc
            title="Need assistance?"
            icon={<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden><path d="M4 18h16M6 18a6 6 0 0 1 12 0M12 9V7" /></svg>}
          >
            <p>Questions before you buy? Email <a href="mailto:support@itflew.com">support@itflew.com</a> or use the chat button.</p>
            <p>Already ordered? <Link href="/track">Track your order</Link> with your email and the order number from your confirmation.</p>
          </Acc>
          <Acc
            title="Standard or express shipping"
            icon={<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden><path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" /><circle cx="7" cy="17.5" r="1.6" /><circle cx="17" cy="17.5" r="1.6" /></svg>}
          >
            <p>Standard: {money(stdFee)} flat per order. Ships within 1–3 business days and usually arrives in 7–15 business days, with tracking.</p>
            <p>Express: {money(expFee)} flat per order. Arrives in 3–5 business days, with tracking.</p>
            <p>A partner code makes standard shipping free and takes {money(stdFee)} off express.</p>
          </Acc>
          <Acc
            title="Free returns within 14 days"
            icon={<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.2" aria-hidden><rect x="4" y="5" width="16" height="15" rx="1" /><path d="M4 9h16M9 3v4M15 3v4" /></svg>}
          >
            <p>Return unused items within 14 days for a full refund. <Link href="/shipping-returns">Shipping &amp; Returns</Link></p>
          </Acc>
        </div>
      </section>
    </div>
  );
}
