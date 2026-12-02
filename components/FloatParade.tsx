"use client";

import { useEffect, useRef, useState } from "react";

// "Mind games": everyday things float past on invisible threads.
// Laptop: they drift toward the side the cursor is on. Phone: they follow the scroll direction.
// Idle: a slow drift left to right.

const Can = () => (
  <svg viewBox="0 0 60 100" width="58" height="96" aria-hidden>
    <defs>
      <linearGradient id="fpCan" x1="0" x2="1">
        <stop offset="0" stopColor="#7d1514" />
        <stop offset=".35" stopColor="#c8302d" />
        <stop offset=".55" stopColor="#e2504a" />
        <stop offset="1" stopColor="#6f1211" />
      </linearGradient>
      <linearGradient id="fpLid" x1="0" x2="1">
        <stop offset="0" stopColor="#8d8d8d" />
        <stop offset=".5" stopColor="#efefef" />
        <stop offset="1" stopColor="#7a7a7a" />
      </linearGradient>
    </defs>
    <path d="M10 10 Q30 4 50 10 L52 16 L52 86 L50 92 Q30 98 10 92 L8 86 L8 16 Z" fill="url(#fpCan)" />
    <path d="M10 10 Q30 4 50 10 L52 16 Q30 10 8 16 Z" fill="url(#fpLid)" />
    <path d="M8 86 Q30 92 52 86 L50 92 Q30 98 10 92 Z" fill="url(#fpLid)" />
    <rect x="8" y="40" width="44" height="18" fill="#fff" opacity=".92" />
    <text x="30" y="53" textAnchor="middle" fontFamily="Georgia, serif" fontSize="9" fill="#b22423">IT FLEW!</text>
  </svg>
);

const Coin = () => (
  <svg viewBox="0 0 64 64" width="54" height="54" aria-hidden>
    <defs>
      <radialGradient id="fpCoin" cx=".35" cy=".3" r=".8">
        <stop offset="0" stopColor="#ffffff" />
        <stop offset=".45" stopColor="#c9c9c9" />
        <stop offset="1" stopColor="#7c7c7c" />
      </radialGradient>
    </defs>
    <circle cx="32" cy="32" r="29" fill="url(#fpCoin)" />
    <circle cx="32" cy="32" r="24" fill="none" stroke="#8a8a8a" strokeWidth="1.2" strokeDasharray="2 2.2" />
    <path d="M24 38c2-9 6-15 12-17-2 4-2 8 0 11 3 0 5 2 5 5" fill="none" stroke="#6d6d6d" strokeWidth="2" strokeLinecap="round" />
  </svg>
);

const Card = () => (
  <svg viewBox="0 0 60 84" width="52" height="74" aria-hidden>
    <rect x="1" y="1" width="58" height="82" rx="6" fill="#fff" stroke="#111" strokeWidth="1.4" />
    <text x="8" y="16" fontFamily="Georgia, serif" fontSize="12" fill="#111">A</text>
    <path d="M30 30c-6 6-11 10-11 15a5 5 0 0 0 9 3l-2 7h8l-2-7a5 5 0 0 0 9-3c0-5-5-9-11-15z" fill="#111" />
    <text x="52" y="76" fontFamily="Georgia, serif" fontSize="12" fill="#111" textAnchor="end" transform="rotate(180 47 72)">A</text>
  </svg>
);

const Ring = () => (
  <svg viewBox="0 0 70 50" width="64" height="46" aria-hidden>
    <defs>
      <linearGradient id="fpRing" x1="0" x2="1">
        <stop offset="0" stopColor="#7d7d7d" />
        <stop offset=".3" stopColor="#f4f4f4" />
        <stop offset=".6" stopColor="#bdbdbd" />
        <stop offset="1" stopColor="#6c6c6c" />
      </linearGradient>
    </defs>
    <ellipse cx="35" cy="25" rx="31" ry="20" fill="none" stroke="url(#fpRing)" strokeWidth="9" />
    <ellipse cx="35" cy="25" rx="31" ry="20" fill="none" stroke="#111" strokeWidth="3" />
  </svg>
);

const Keys = () => (
  <svg viewBox="0 0 80 80" width="66" height="66" aria-hidden>
    <defs>
      <linearGradient id="fpKey" x1="0" x2="1">
        <stop offset="0" stopColor="#8a8a8a" />
        <stop offset=".5" stopColor="#ededed" />
        <stop offset="1" stopColor="#8f8f8f" />
      </linearGradient>
    </defs>
    <circle cx="40" cy="14" r="10" fill="none" stroke="url(#fpKey)" strokeWidth="3.5" />
    <g fill="url(#fpKey)" stroke="#6e6e6e" strokeWidth=".8">
      <path d="M30 22a9 9 0 1 0 6 6l14 26-4 3 3 4-4 3 3 4-5 3-16-38a9 9 0 0 0 3-11z" />
      <path d="M48 22a8 8 0 1 1-4 7l-8 30 4 2-2 4 4 2-2 5 5 1 9-40a8 8 0 0 1-6-11z" />
    </g>
  </svg>
);

const Bill = () => (
  <svg viewBox="0 0 110 50" width="96" height="44" aria-hidden>
    <rect x="1" y="1" width="108" height="48" rx="3" fill="#d9dfd2" stroke="#55644f" strokeWidth="1.4" />
    <rect x="7" y="7" width="96" height="36" rx="2" fill="none" stroke="#7b8a73" strokeWidth="1" />
    <circle cx="55" cy="25" r="11" fill="none" stroke="#55644f" strokeWidth="1.4" />
    <text x="14" y="20" fontFamily="Georgia, serif" fontSize="10" fill="#55644f">1</text>
    <text x="96" y="40" fontFamily="Georgia, serif" fontSize="10" fill="#55644f" textAnchor="end">1</text>
  </svg>
);

const ITEMS = [
  { C: Can, drop: 46, bob: 4.2 },
  { C: Coin, drop: 92, bob: 3.4 },
  { C: Card, drop: 58, bob: 5.1 },
  { C: Ring, drop: 104, bob: 3.8 },
  { C: Keys, drop: 64, bob: 4.6 },
  { C: Bill, drop: 98, bob: 5.6 },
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
    ITEMS.map(({ C, drop, bob }, i) => (
      <div className="fp-item" key={`${copy}-${i}`} style={{ ["--drop" as string]: `${drop}px`, ["--bob" as string]: `${bob}s`, ["--delay" as string]: `${-i * 0.9}s` }}>
        <span className="fp-thread" />
        <div className="fp-obj">
          <C />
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
