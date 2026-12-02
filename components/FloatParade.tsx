"use client";

import { useEffect, useRef, useState } from "react";

// "Mind games": everyday things float past on invisible threads.
// Laptop: they drift toward the side the cursor is on. Phone: they follow the scroll direction.
// Idle: a slow drift left to right.

// Hand-drawn ink and gouache illustrations (public/parade), cut out on transparent backgrounds.
const ITEMS = [
  { src: "/parade/can.webp", w: 463, h: 618, height: 104, alt: "It Flew! can", drop: 40, bob: 4.2 },
  { src: "/parade/coin.webp", w: 398, h: 426, height: 70, alt: "Coin", drop: 92, bob: 3.4 },
  { src: "/parade/card.webp", w: 499, h: 627, height: 96, alt: "Ace of spades", drop: 50, bob: 5.1 },
  { src: "/parade/ring.webp", w: 380, h: 397, height: 70, alt: "Ring", drop: 100, bob: 3.8 },
  { src: "/parade/keys.webp", w: 437, h: 581, height: 100, alt: "Keys", drop: 56, bob: 4.6 },
  { src: "/parade/bill.webp", w: 764, h: 497, height: 74, alt: "Dollar bill", drop: 96, bob: 5.6 },
];

const BASE = 26; // px per second when idle

export default function FloatParade() {
  const track = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    let x = 0;
    let vel = BASE;
    let target = BASE;
    let boost = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let raf = 0;

    const onMouse = (e: MouseEvent) => {
      // cursor left of centre pulls them left, right pulls them right; further out = faster
      const t = (e.clientX / window.innerWidth) * 2 - 1;
      target = Math.sign(t || 1) * (BASE + Math.abs(t) * 70);
    };
    const onScroll = () => {
      const dy = window.scrollY - lastY;
      lastY = window.scrollY;
      if (!dy) return;
      target = Math.sign(dy) * BASE * 1.4;
      boost = Math.min(240, boost + Math.abs(dy) * 1.2);
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) {
        boost *= 0.94;
        const want = target + Math.sign(target) * boost;
        vel += (want - vel) * Math.min(1, dt * 2.2);
        const half = el.scrollWidth / 2;
        x = (((x + vel * dt) % half) + half) % half;
        el.style.transform = `translate3d(${x - half}px,0,0)`;
      }
      raf = requestAnimationFrame(tick);
    };

    if (fine) window.addEventListener("mousemove", onMouse, { passive: true });
    else window.addEventListener("scroll", onScroll, { passive: true });
    if (!reduce) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const toggle = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  const row = (copy: number) =>
    ITEMS.map(({ src, w, h, height, drop, bob }, i) => (
      <div className="fp-item" key={`${copy}-${i}`} style={{ ["--drop" as string]: `${drop}px`, ["--bob" as string]: `${bob}s`, ["--delay" as string]: `${-i * 0.9}s` }}>
        <span className="fp-thread" />
        <div className="fp-obj">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} width={Math.round((w / h) * height)} height={height} alt="" draggable={false} decoding="async" />
        </div>
      </div>
    ));

  return (
    <section className={`fp${paused ? " is-paused" : ""}`} aria-label="Things that flew">
      <div className="fp-track" ref={track}>
        {row(0)}
        {row(1)}
        {row(2)}
        {row(3)}
      </div>
      <button className="fp-pause" onClick={toggle} aria-label={paused ? "Play animation" : "Pause animation"}>
        {paused ? (
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden><path d="M8 5.5v13l11-6.5z" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden><path d="M7 5h3v14H7zM14 5h3v14h-3z" /></svg>
        )}
      </button>
    </section>
  );
}
