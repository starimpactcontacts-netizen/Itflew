"use client";

import Link from "next/link";
import { useEffect } from "react";
import { CATALOG } from "@/lib/products";
import { fmt, shipPrice, unitPrice } from "@/lib/currency";
import { useReferral } from "@/lib/useReferral";
import { useCurrency } from "@/lib/useCurrency";
import { useCart } from "./CartProvider";
import DeliveryEstimate from "./DeliveryEstimate";

// Dior-style bag: white bottom sheet on phones (about half the screen), side panel on desktop.
export default function CartDrawer() {
  const { items, qty, setItem, open, setOpen } = useCart();
  const cur = useCurrency();
  const free = useReferral();
  const ship = free ? 0 : shipPrice(cur);
  const subtotal = Object.entries(items).reduce((t, [slug, n]) => t + (CATALOG[slug] ? unitPrice(slug, cur) : 0) * n, 0);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, setOpen]);

  if (!open) return null;

  return (
    <div className="bag-wrap" onClick={() => setOpen(false)}>
      <aside className="bag" role="dialog" aria-modal="true" aria-label="Your bag" onClick={(e) => e.stopPropagation()}>
        <span className="bag-grip" aria-hidden />
        <div className="bag-head">
          <h2>Your Bag</h2>
          <span className="bag-count">{qty} {qty === 1 ? "product" : "products"}</span>
          <button className="bag-x" aria-label="Close bag" onClick={() => setOpen(false)}>
            <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M5 5l14 14M19 5L5 19" /></svg>
          </button>
        </div>

        {qty === 0 ? (
          <div className="bag-empty">
            <p>Your bag is empty.</p>
            <Link href="/#now-showing" className="co-primary" onClick={() => setOpen(false)}>
              <span>Shop It Flew!</span><span>›</span>
            </Link>
          </div>
        ) : (
          <>
            {Object.entries(items).map(([slug, n]) => {
              const p = CATALOG[slug];
              if (!p) return null;
              return (
                <div className="bag-item" key={slug}>
                  <div className="bag-img">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={p.image} alt={p.name} />
                  </div>
                  <div className="bag-info">
                    <p className="bag-name" translate="no">{p.name}</p>
                    <p className="bag-sub">{p.bagNote(n)}</p>
                    <div className="bag-row">
                      <div className="bag-ctrl">
                        <div className="bag-qty" aria-label={`${p.name} quantity`}>
                          <button aria-label="Decrease" onClick={() => setItem(slug, n - 1)}>−</button>
                          <span>{n}</span>
                          <button aria-label="Increase" onClick={() => setItem(slug, Math.min(10, n + 1))}>+</button>
                        </div>
                        <button className="co-u co-muted bag-remove" onClick={() => setItem(slug, 0)}>Remove</button>
                      </div>
                      <span translate="no">{fmt(unitPrice(slug, cur) * n, cur)}</span>
                    </div>
                  </div>
                </div>
              );
            })}
            <div className="bag-foot">
              <div className="bag-line"><span>Subtotal</span><span translate="no">{fmt(subtotal, cur)}</span></div>
              <div className="bag-line"><span>Delivery</span><span translate="no">{ship ? fmt(ship, cur) : "Free"}</span></div>
              <DeliveryEstimate />
              <Link href="/checkout" className="co-primary" onClick={() => setOpen(false)}>
                <span>Continue to checkout</span>
                <span translate="no">{fmt(subtotal + ship, cur)}</span>
              </Link>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
