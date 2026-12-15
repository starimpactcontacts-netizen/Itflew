"use client";

import Image from "next/image";
import Link from "next/link";
import { CATALOG } from "@/lib/products";
import Price from "@/components/Price";
import { useWishlist } from "@/lib/wishlist";
import { useCart } from "@/components/CartProvider";

// Product shots for the cards (3:4, same as the product page galleries)
const CARD: Record<string, { src: string; w: number; h: number; bg: string }> = {
  "fly-thread-max": { src: "/product/fly-thread-max.webp", w: 1024, h: 1024, bg: "#ffffff" },
  "fly-thread-pro-2026": { src: "/product/fly-thread-pro-2026.webp", w: 1024, h: 1024, bg: "#ffffff" },
  "fly-thread-pro": { src: "/product/fly-thread-pro-1.webp", w: 843, h: 1264, bg: "#000000" },
  "fly-thread": { src: "/product/reel-three-v1-w.webp", w: 896, h: 1200, bg: "#ffffff" },
  "fly-ring": { src: "/product/fly-ring-1.webp", w: 896, h: 1200, bg: "#0a0908" },
};

function Heart({ on }: { on: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4" aria-hidden>
      <path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />
    </svg>
  );
}

function Card({ slug, saved, toggle }: { slug: string; saved: boolean; toggle: (s: string) => void }) {
  const p = CATALOG[slug];
  const c = CARD[slug];
  const { add } = useCart();
  const href = `/products/${slug}`;
  return (
    <article className="wl-card">
      <div className="wl-media" style={{ background: c.bg }}>
        <Link href={href} aria-label={p.name}>
          <Image src={c.src} alt={p.name} width={c.w} height={c.h} unoptimized />
        </Link>
        <button type="button" className={`wl-heart${saved ? " on" : ""}`} aria-pressed={saved} aria-label={saved ? `Remove ${p.name} from wishlist` : `Add ${p.name} to wishlist`} onClick={() => toggle(slug)}>
          <Heart on={saved} />
        </button>
      </div>
      <Link href={href} className="wl-name">{p.name}</Link>
      <p className="wl-price"><Price slug={p.slug} /></p>
      <button type="button" className="wl-add" onClick={() => add(1, slug)} disabled={p.soldOut}>{p.soldOut ? (p.comingSoon ? "Coming soon" : "Out of stock") : "Add to cart"}</button>
    </article>
  );
}

export default function WishlistView() {
  const { saved, toggle } = useWishlist();
  const all = Object.keys(CATALOG);
  if (saved === null) return <div className="wl" />; // reading this browser's saves

  return (
    <div className="wl">
      {saved.length === 0 ? (
        <div className="wl-empty">
          <h1>Your wishlist is empty!</h1>
          <p>Tap the heart on anything you like and it stays saved here, ready for when you come back.</p>
          <Link href="/products/fly-thread" className="wl-cta">Discover</Link>
        </div>
      ) : (
        <>
          <div className="wl-empty wl-head">
            <h1>Your wishlist</h1>
            <p>{saved.length} {saved.length === 1 ? "item" : "items"} saved on this device.</p>
          </div>
          <div className="wl-grid">
            {saved.map((s) => <Card key={s} slug={s} saved toggle={toggle} />)}
          </div>
        </>
      )}

      <h2 className="wl-h2">{saved.length ? "The collection" : "Need inspiration?"}</h2>
      <div className="wl-grid">
        {all.map((s) => <Card key={s} slug={s} saved={saved.includes(s)} toggle={toggle} />)}
      </div>
    </div>
  );
}
