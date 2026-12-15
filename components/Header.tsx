"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useCart } from "./CartProvider";
import TrackPanel from "./TrackPanel";
import { useWishlist } from "@/lib/wishlist";

const MAIN: [string, string][] = [["Fly Thread Max", "/products/fly-thread-max"], ["Fly Thread Pro 2026", "/products/fly-thread-pro-2026"], ["Fly Thread Pro", "/products/fly-thread-pro"], ["Fly Thread Mini", "/products/fly-thread"], ["Fly Ring", "/products/fly-ring"]];
const SUB: [string, string][] = [["How it works", "/#how"], ["Our story", "/about"], ["Join the list", "/#list"], ["Become a partner", "/partners"]];
const UTIL: [string, string][] = [["Track order", "/track"], ["Customer service", "/contact"], ["Shipping & returns", "/shipping-returns"]];

export default function Header() {
  const { qty, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [overFooter, setOverFooter] = useState(false);
  const [bare, setBare] = useState(false); // product page: no bar background while the photos are under it
  const [track, setTrack] = useState(false);
  const wish = useWishlist().saved ?? [];
  const path = usePathname();
  const router = useRouter();
  const overlay = path === "/";

  useEffect(() => {
    document.body.style.overflow = menu ? "hidden" : "";
  }, [menu]);

  useEffect(() => {
    const on = () => {
      setScrolled(window.scrollY > 40);
      const hr = document.querySelector(".header")?.getBoundingClientRect();
      const hh = hr ? hr.top * 2 + hr.height : 64; // centre of the bar = hh / 2
      // black header whenever it sits over a black section (Now Showing, product page story, footer…):
      // look at what is directly under the bar and find the first painted background behind it.
      const y = hh / 2, x = window.innerWidth / 2;
      let dark = false;
      for (const el of document.elementsFromPoint(x, y)) {
        if (el.closest(".header")) continue;
        let n: Element | null = el, found = false;
        while (n && n !== document.body && n !== document.documentElement) {
          const bg = getComputedStyle(n).backgroundColor;
          const m = bg.match(/rgba?\(([\d.]+),\s*([\d.]+),\s*([\d.]+)(?:,\s*([\d.]+))?/);
          if (m && (m[4] === undefined || +m[4] > 0.6)) {
            const black = 0.2126 * +m[1] + 0.7152 * +m[2] + 0.0722 * +m[3] < 48; // dark enough for white icons
            const big = (n as HTMLElement).offsetHeight >= window.innerHeight * 0.5;
            // a small black box (a card, a video frame) doesn't decide it: keep looking at what holds it
            if (!black || big) { dark = black; found = true; break; }
          }
          n = n.parentElement;
        }
        if (found) break;
      }
      setOverFooter(dark);
      const pg = path.startsWith("/products/") ? document.querySelector(".pg") : null;
      setBare(!!pg && pg.getBoundingClientRect().bottom > (hr ? hr.bottom : 64));
    };
    let raf = 0;
    const tick = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(on); };
    on();
    // capture: also catches the product gallery's sideways swipes, so the icons follow each photo
    window.addEventListener("scroll", tick, { passive: true, capture: true });
    window.addEventListener("resize", tick);
    return () => { cancelAnimationFrame(raf); window.removeEventListener("scroll", tick, { capture: true }); window.removeEventListener("resize", tick); };
  }, [path]);

  const solid = !overlay || scrolled || menu;
  const dark = overFooter && !menu && solid;

  if (path.startsWith("/checkout")) {
    return (
      <header className="header is-solid co-header">
        <button className="co-back" onClick={() => (window.history.length > 1 ? router.back() : router.push("/products/fly-thread"))}>
          <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><path d="M15 4l-8 8 8 8" /></svg>
          Back
        </button>
        <Link href="/" className="co-logo" aria-label="It Flew! home">
          <Image src="/wordmark-black.png" alt="It Flew!" width={672} height={140} priority />
        </Link>
        <span aria-hidden />
      </header>
    );
  }

  return (
    <header className={`header header-dior ${solid ? "is-solid" : "is-overlay"}${dark ? " ink-on" : ""}${bare && !menu ? " is-bare" : ""}`}>
      <span className="hd-ink" aria-hidden />
      <div className="hd-side hd-left">
        <button className="icon-btn" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>
          {menu ? (
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg>
          ) : (
            <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><path d="M4 9h16M4 15h16" /></svg>
          )}
        </button>
        <Link href="/products/fly-thread" className="icon-btn" aria-label="Shop" onClick={() => setMenu(false)}>
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></svg>
        </Link>
      </div>
      <Link href="/" className="brand hd-brand" aria-label="It Flew! home" onClick={() => setMenu(false)}>
        <span className="hd-marks">
          <Image className="hd-mark-dark" src="/wordmark-black.png" alt="It Flew!" width={672} height={140} priority />
          <Image className="hd-mark-light" src="/wordmark-white.png" alt="" aria-hidden width={672} height={140} priority />
        </span>
      </Link>
      <div className="hd-side hd-right">
        <Link href="/wishlist" className="icon-btn hd-heart" aria-label={wish.length ? `Wishlist, ${wish.length} saved` : "Wishlist"} onClick={() => setMenu(false)}>
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" fill={wish.length ? "currentColor" : "none"} /></svg>
        </Link>
        <button className="icon-btn" aria-label="Track your order" onClick={() => { setMenu(false); setTrack(true); }}>
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><circle cx="12" cy="8" r="4" /><path d="M4.5 20.5c0-4.2 3.4-6.8 7.5-6.8s7.5 2.6 7.5 6.8" /></svg>
        </button>
        <button className="icon-btn cart-btn" aria-label={`Bag, ${qty} items`} onClick={() => setOpen(true)}>
          <svg viewBox="0 0 24 24" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden><path d="M5 8.5h14v12H5z" /><path d="M9 8.5V7a3 3 0 0 1 6 0v1.5" /></svg>
          {qty > 0 && <span className="hd-count">{qty}</span>}
        </button>
      </div>

      {track && <TrackPanel onClose={() => setTrack(false)} />}
      <nav className={`menu${menu ? " is-open" : ""}`} aria-label="Menu" aria-hidden={!menu} inert={!menu}>
        <div className="menu-main" translate="no">
          {MAIN.map(([l, h], i) => <Link key={h} href={h} style={{ ["--i" as string]: i }} onClick={() => setMenu(false)}>{l}</Link>)}
        </div>
        <div className="menu-sub">
          {SUB.map(([l, h], i) => <Link key={h} href={h} style={{ ["--i" as string]: i + MAIN.length }} onClick={() => setMenu(false)}>{l}</Link>)}
        </div>
        <div className="menu-util">
          {UTIL.map(([l, h], i) => <Link key={h} href={h} style={{ ["--i" as string]: i + MAIN.length + SUB.length }} onClick={() => setMenu(false)}>{l}</Link>)}
          <p style={{ ["--i" as string]: MAIN.length + SUB.length + UTIL.length }}>Shipping : <span>Worldwide</span></p>
        </div>
      </nav>
    </header>
  );
}
