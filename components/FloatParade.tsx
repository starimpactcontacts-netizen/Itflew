"use client";

import { useEffect, useRef, useState } from "react";

// "Mind games": everyday things hang from fine thread and drift past.
// Laptop: they drift toward the side the cursor is on. Phone: they follow the scroll direction.
// Idle: a slow drift left to right.
// Each object is a little pendulum on an elastic thread: it swings when the row speeds up or
// slows down, sways in a light breeze, gets nudged when the cursor brushes it, and can be grabbed,
// pulled (the thread stretches) and let go.

// Hand-drawn ink and gouache illustrations (public/parade), cut out on transparent backgrounds.
// ax/ay: where the thread is tied, as a fraction of the image (its highest point).
const ITEMS = [
  { src: "/parade/can.webp", w: 463, h: 618, height: 104, drop: 40, ax: 0.504, ay: 0.011 },
  { src: "/parade/coin.webp", w: 398, h: 426, height: 70, drop: 92, ax: 0.544, ay: 0.016 },
  { src: "/parade/card.webp", w: 499, h: 627, height: 96, drop: 50, ax: 0.319, ay: 0.011 },
  { src: "/parade/ring.webp", w: 380, h: 397, height: 70, drop: 100, ax: 0.411, ay: 0.018 },
  { src: "/parade/keys.webp", w: 437, h: 581, height: 100, drop: 56, ax: 0.556, ay: 0.012 },
  { src: "/parade/bill.webp", w: 764, h: 497, height: 74, drop: 96, ax: 0.866, ay: 0.014 },
];
const COPIES = 4;

const BASE = 26; // px per second when idle
const GRAVITY = 1400; // px/s²
const K = 90; // thread stiffness (per unit mass)
const DAMP = 1.1; // air drag
const MAX_STRETCH = 2.2; // how far the thread can be pulled, as a multiple of its length

type Bob = { x: number; y: number; vx: number; vy: number; rest: number; drop: number; phase: number };

export default function FloatParade() {
  const section = useRef<HTMLElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const pausedRef = useRef(false);

  useEffect(() => {
    const el = track.current;
    const sec = section.current;
    if (!el || !sec) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce";
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    const items = Array.from(el.querySelectorAll<HTMLElement>(".fp-item"));
    const paths = items.map((it) => it.querySelector<SVGPathElement>("path")!);
    const objs = items.map((it) => it.querySelector<HTMLElement>(".fp-obj")!);
    const bobs: Bob[] = items.map((_, i) => {
      const drop = ITEMS[i % ITEMS.length].drop;
      // natural length is a little shorter than the hanging length: the weight stretches it to `drop`
      return { x: 0, y: drop, vx: 0, vy: 0, drop, rest: drop - GRAVITY / K, phase: i * 1.7 };
    });

    let x = 0;
    let vel = BASE;
    let prevVel = BASE;
    let target = BASE;
    let boost = 0;
    let last = performance.now();
    let lastY = window.scrollY;
    let raf = 0;
    let visible = true;
    let drag: { i: number; px: number; py: number; t: number; vx: number; vy: number } | null = null;
    let lastPointer: { x: number; y: number } | null = null;

    const draw = (i: number) => {
      const b = bobs[i];
      const half = items[i].offsetWidth / 2;
      const len = Math.hypot(b.x, b.y);
      // a slack thread bows sideways; a pulled one is dead straight
      const slack = Math.max(0, b.rest + GRAVITY / K - len);
      const mx = half + b.x / 2 + slack * 0.6;
      const my = b.y / 2;
      paths[i].setAttribute("d", `M${half} 0 Q${mx.toFixed(1)} ${my.toFixed(1)} ${(half + b.x).toFixed(1)} ${b.y.toFixed(1)}`);
      const angle = (-Math.atan2(b.x, b.y) * 180) / Math.PI;
      objs[i].style.transform = `translate(${b.x.toFixed(1)}px, ${b.y.toFixed(1)}px) rotate(${angle.toFixed(2)}deg)`;
    };

    const step = (dt: number, trackAccel: number, now: number) => {
      for (let i = 0; i < bobs.length; i++) {
        const b = bobs[i];
        if (drag && drag.i === i) {
          draw(i);
          continue;
        }
        const len = Math.hypot(b.x, b.y) || 1;
        // thread only pulls, it never pushes
        const pull = len > b.rest ? K * (len - b.rest) : 0;
        let ax = (-pull * b.x) / len;
        let ay = (-pull * b.y) / len + GRAVITY;
        // the row speeding up or slowing down swings the bob the other way
        ax -= trackAccel * 0.9;
        // light breeze so nothing is ever perfectly still
        ax += Math.sin(now / 1000 * 0.9 + b.phase) * 34 + Math.sin(now / 1000 * 2.3 + b.phase * 2) * 12;
        ax -= DAMP * b.vx;
        ay -= DAMP * b.vy;
        b.vx += ax * dt;
        b.vy += ay * dt;
        b.x += b.vx * dt;
        b.y += b.vy * dt;
        // can't fly up through the top edge
        if (b.y < 8) {
          b.y = 8;
          b.vy = Math.abs(b.vy) * 0.3;
        }
        draw(i);
      }
    };

    const local = (cx: number, cy: number, i: number) => {
      // pointer position relative to item i's tie point at the top edge
      const r = sec.getBoundingClientRect();
      const it = items[i];
      const ax = r.left + x - el.scrollWidth / 2 + it.offsetLeft + it.offsetWidth / 2;
      return { x: cx - ax, y: cy - r.top };
    };

    const onDown = (e: PointerEvent) => {
      const obj = (e.target as HTMLElement).closest(".fp-obj");
      if (!obj) return;
      const i = objs.indexOf(obj as HTMLElement);
      if (i < 0) return;
      e.preventDefault();
      (obj as HTMLElement).setPointerCapture(e.pointerId);
      const p = local(e.clientX, e.clientY, i);
      const b = bobs[i];
      drag = { i, px: p.x - b.x, py: p.y - b.y, t: performance.now(), vx: 0, vy: 0 };
      sec.classList.add("is-dragging");
    };
    const onMove = (e: PointerEvent) => {
      if (drag) {
        const b = bobs[drag.i];
        const p = local(e.clientX, e.clientY, drag.i);
        let nx = p.x - drag.px;
        let ny = p.y - drag.py;
        // stretch limit: the further you pull, the more the thread resists
        const max = b.drop * MAX_STRETCH + 40;
        const len = Math.hypot(nx, ny) || 1;
        if (len > b.drop) {
          const over = len - b.drop;
          const eased = b.drop + (max - b.drop) * (1 - Math.exp(-over / (max - b.drop)));
          nx = (nx / len) * eased;
          ny = (ny / len) * eased;
        }
        ny = Math.max(8, ny);
        const now = performance.now();
        const dt = Math.max(0.008, (now - drag.t) / 1000);
        drag.vx = drag.vx * 0.5 + ((nx - b.x) / dt) * 0.5;
        drag.vy = drag.vy * 0.5 + ((ny - b.y) / dt) * 0.5;
        drag.t = now;
        b.x = nx;
        b.y = ny;
        if (pausedRef.current || reduce) draw(drag.i);
        return;
      }
      // brushing past an object with the cursor gives it a nudge
      if (!fine || pausedRef.current || reduce) return;
      if (lastPointer) {
        const mvx = e.clientX - lastPointer.x;
        const mvy = e.clientY - lastPointer.y;
        for (let i = 0; i < bobs.length; i++) {
          const b = bobs[i];
          const p = local(e.clientX, e.clientY, i);
          const d = Math.hypot(p.x - b.x, p.y - (b.y + ITEMS[i % ITEMS.length].height / 2));
          if (d < 60) {
            b.vx += mvx * 9;
            b.vy += mvy * 5;
          }
        }
      }
      lastPointer = { x: e.clientX, y: e.clientY };
    };
    const onUp = () => {
      if (!drag) return;
      const b = bobs[drag.i];
      // let go: it flings with the hand's speed and the stretched thread snaps it back
      b.vx = Math.max(-1500, Math.min(1500, drag.vx * 0.6));
      b.vy = Math.max(-1500, Math.min(1500, drag.vy * 0.6));
      drag = null;
      sec.classList.remove("is-dragging");
    };
    const onLeave = () => {
      lastPointer = null;
    };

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
      const dt = Math.min(0.033, (now - last) / 1000);
      last = now;
      if (!pausedRef.current && visible) {
        boost *= 0.94;
        if (!drag) {
          const want = target + Math.sign(target) * boost;
          vel += (want - vel) * Math.min(1, dt * 2.2);
        } else {
          vel *= 0.85; // hold the row still while something is being pulled
        }
        const accel = (vel - prevVel) / Math.max(dt, 0.001);
        prevVel = vel;
        const half = el.scrollWidth / 2;
        x = (((x + vel * dt) % half) + half) % half;
        el.style.transform = `translate3d(${x - half}px,0,0)`;
        // two half-steps keep the stiff thread stable
        step(dt / 2, accel, now);
        step(dt / 2, accel, now);
      }
      raf = requestAnimationFrame(tick);
    };

    const io = new IntersectionObserver(([en]) => {
      visible = en.isIntersecting;
      last = performance.now();
    });
    io.observe(sec);

    for (let i = 0; i < bobs.length; i++) draw(i);
    sec.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    sec.addEventListener("pointerleave", onLeave);
    if (fine) window.addEventListener("mousemove", onMouse, { passive: true });
    else window.addEventListener("scroll", onScroll, { passive: true });
    if (!reduce) raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      sec.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      sec.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("mousemove", onMouse);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const toggle = () => {
    pausedRef.current = !pausedRef.current;
    setPaused(pausedRef.current);
  };

  const items = Array.from({ length: COPIES }, (_, copy) =>
    ITEMS.map(({ src, w, h, height, drop, ax, ay }, i) => {
      const width = Math.round((w / h) * height);
      return (
        <div className="fp-item" key={`${copy}-${i}`}>
          <svg className="fp-thread" aria-hidden>
            <path d={`M0 0 L0 ${drop}`} />
          </svg>
          <div className="fp-obj" style={{ transform: `translate(0px, ${drop}px)`, transformOrigin: "0 0" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              width={width}
              height={height}
              alt=""
              draggable={false}
              decoding="async"
              style={{ marginLeft: -ax * width, marginTop: -ay * height }}
            />
          </div>
        </div>
      );
    })
  );

  return (
    <section ref={section} className={`fp${paused ? " is-paused" : ""}`} aria-label="Things that flew">
      <div className="fp-track" ref={track}>
        {items}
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
