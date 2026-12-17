"use client";

import { ExpressPrice } from "./Price";
import Stars from "./Stars";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useCart } from "./CartProvider";
import { useDelivery } from "./useDelivery";
import { CATALOG } from "@/lib/products";
import { fmt, shipPrice, unitPrice } from "@/lib/currency";
import { useReferralCode } from "@/lib/useReferral";
import { useCurrency } from "@/lib/useCurrency";

const MORE =
  " Clip it inside a collar or jacket, draw out the thread and hook it to a can, a ring, a card or a bill. Lift your hands and it rises. When you are done, the thread winds back into the reel and nothing is left to find.";

const Chev = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
);

function Acc({ title, open = false, children }: { title: string; open?: boolean; children: React.ReactNode }) {
  const [on, setOn] = useState(open);
  return (
    <div className={`dr-acc-item${on ? " on" : ""}`}>
      <button className="dr-acc-head" onClick={() => setOn(!on)} aria-expanded={on}>
        <span>{title}</span>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><path d="M4 12h16" />{!on && <path d="M12 4v16" />}</svg>
      </button>
      <div className="dr-acc-body"><div>{children}</div></div>
    </div>
  );
}

// plain data only: these props come from server pages
type Offer = { title: string; lead: string; unit: string; per: number };
type BuyProps = {
  slug?: string;
  sub?: string;
  offer?: Offer;
  more?: string;
  tutorial?: boolean;
  tutorialAt?: string; // id of an on-page tutorial section to scroll to, instead of the tutorial popup
  minimal?: boolean; // coming-soon page: name, price and the Coming soon button only
  wishKey?: string;
  rating?: { count: number; avg: number };
};

const THREAD_OFFER: Offer = { title: "Buy 1, Get 2", lead: "Every Fly Thread Mini ships with an extra reel, free.", unit: "reels", per: 2 };

export default function PdpBuy({
  slug = "fly-thread",
  sub: _sub,
  offer = THREAD_OFFER,
  more = MORE,
  tutorial = true,
  tutorialAt,
  minimal = false,
  wishKey = "itflew-wish-itr",
  rating,
}: BuyProps) {
  const product = CATALOG[slug];
  const { add } = useCart();
  const cur = useCurrency();
  const refCode = useReferralCode();
  const free = !!refCode;
  const [qty, setQty] = useState(1);
  const [pick, setPick] = useState(false);
  const [saved, setSaved] = useState(false);
  const [sticky, setSticky] = useState(false);
  const addRef = useRef<HTMLButtonElement>(null);
  const delivery = useDelivery();

  useEffect(() => {
    const read = () => { try { setSaved(localStorage.getItem(wishKey) === "1"); } catch {} };
    read();
    window.addEventListener("itflew-wish", read);
    return () => window.removeEventListener("itflew-wish", read);
  }, [wishKey]);
  const toggleSave = () => {
    try { localStorage.setItem(wishKey, saved ? "0" : "1"); } catch {}
    setSaved(!saved);
    window.dispatchEvent(new Event("itflew-wish"));
  };

  // show the bottom bar once the main Add to cart button has scrolled off the top
  useEffect(() => {
    const el = addRef.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setSticky(!e.isIntersecting && e.boundingClientRect.top < 0));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const openTutorial = () => {
    if (tutorialAt) document.getElementById(tutorialAt)?.scrollIntoView({ behavior: "smooth", block: "start" });
    else window.dispatchEvent(new Event("itflew:show-tutorial"));
  };

  return (
    <div className="dr">
      <div className="dr-top">
        <span className="dr-kicker">{product.comingSoon ? "Coming soon" : product.model ?? "New"}</span>
        <button className={`dr-heart-top${saved ? " on" : ""}`} onClick={toggleSave} aria-pressed={saved} aria-label={saved ? "Remove from wishlist" : "Add to wishlist"}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill={saved ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" /></svg>
        </button>
      </div>
      <h1 className="dr-name" translate="no">{product.name}</h1>
      {rating && rating.count > 0 && (
        <a href="#reviews" className="dr-rating"><Stars value={rating.avg} size={15} /><span>({rating.count})</span></a>
      )}
      <p className="dr-price" translate="no">{fmt(unitPrice(product.slug, cur), cur)}</p>
      {!minimal && !product.soldOut && <XmasLine />}
      {refCode && !minimal && <p className="dr-ref"><span translate="no">{refCode}</span> sent you · Free shipping applied</p>}

      {!minimal && <div className="dr-opts">
        <button className="dr-link" onClick={() => setPick(!pick)} aria-expanded={pick}>
          {qty === 1 ? "Select quantity" : `Quantity: ${qty}`}
        </button>
        {tutorial && (
          <button className="dr-link" onClick={openTutorial}>
            Watch tutorial
            <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden><path d="M9 5l7 7-7 7" /></svg>
          </button>
        )}
      </div>}
      {pick && !minimal && (
        <div className="dr-qty" role="radiogroup" aria-label="Quantity">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} role="radio" aria-checked={qty === n} className={qty === n ? "on" : ""} onClick={() => { setQty(n); setPick(false); }}>
              {n}
            </button>
          ))}
        </div>
      )}

      <button ref={addRef} className="dr-add dr-pill" onClick={() => add(qty, product.slug)} disabled={product.soldOut}>
        {product.soldOut ? (product.comingSoon ? "Coming soon" : "Out of stock") : <>Add to cart{qty > 1 ? <> · <span translate="no">{fmt(unitPrice(product.slug, cur) * qty, cur)}</span></> : ""}</>}
      </button>
      {!minimal && <>
      <button className="dr-advisor" onClick={() => window.dispatchEvent(new Event("itflew:open-chat"))}>Questions? Chat with us</button>
      <ul className="dr-pay" aria-label="Accepted payment methods">
        {["apple-pay", "google-pay", "visa", "mastercard", "amex", "discover", "klarna"].map((m) => (
          // eslint-disable-next-line @next/next/no-img-element
          <li key={m}><img src={`/pay/${m}.svg`} alt={m.replace("-", " ")} width={38} height={24} loading="lazy" /></li>
        ))}
      </ul>
      </>}
      <p className="dr-ship">{!product.soldOut && <svg className="dr-check" viewBox="0 0 16 16" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M2.5 8.5l3.5 3.5 7.5-8" /></svg>}<span>{product.soldOut ? product.comingSoon ? <><strong className="dr-instock">Coming soon</strong> · Tap the heart to save it.</> : <><strong className="dr-instock">Out of stock</strong> · Restocking soon. Tap the heart to save it.</> : <><strong className="dr-instock">In stock!</strong> · Arrives in 7–15 business days, or 3–5 with express · 14-day returns.</>}</span></p>

      {!product.soldOut && <div className={`dr-sticky${sticky ? " show" : ""}`} aria-hidden={!sticky}>
        <button className="dr-add dr-pill" onClick={() => add(qty, product.slug)} tabIndex={sticky ? 0 : -1} disabled={product.soldOut}>
          {product.soldOut ? (product.comingSoon ? "Coming soon" : "Out of stock") : <>Add to cart · <span translate="no">{fmt(unitPrice(product.slug, cur) * qty, cur)}</span></>}
        </button>
      </div>}

      {!minimal && <div className="dr-acc">
        <Acc title="Description">
          <p>{product.blurb}{more}</p>
        </Acc>
        <Acc title="Key Features">
          <ul className="dr-details">
            {[offer.lead, ...product.details].map((d) => <li key={d}>{d}</li>)}
          </ul>
        </Acc>
        <Acc title="Shipping & Returns | Import Duty & Tax">
          <p>{free ? <>Shipping is free on this order, thanks to the creator who sent you.</> : <>Shipping is a flat <span translate="no">{fmt(shipPrice(cur), cur)}</span> per order, however many you buy.</>} Holiday season: orders ship within 1–3 business days and usually arrive in 7–15 business days, with tracking. Need it sooner? Choose express at checkout: <ExpressPrice />, 3–5 business days.{delivery.by ? ` Order now and it should arrive${delivery.place ? ` in ${delivery.place}` : ""} by ${delivery.by}.` : ""}</p>
          <p>Return unused items within 14 days of delivery for a full refund of the item price. If something arrives damaged, we replace it free.</p>
          <p>Prices include applicable duties and taxes for your country, so there are no extra customs fees to pay on delivery. <Link href="/shipping-returns">Full policy</Link></p>
        </Acc>
        {tutorial && (
          <button className="dr-acc-link" onClick={openTutorial}>
            How it works <Chev />
          </button>
        )}
      </div>}
    </div>
  );
}

// gift season: the first thing under the price says it can still arrive before Christmas
function XmasLine() {
  const { xmas, expressBy } = useDelivery();
  if (!xmas || !expressBy) return null;
  return <p className="dr-xmas"><strong>Arrives before Christmas</strong> · express, by {expressBy.replace(/^\w+, /, "")}</p>;
}
