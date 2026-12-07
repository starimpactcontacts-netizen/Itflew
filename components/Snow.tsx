"use client";

import { useEffect, useRef } from "react";

// Camera-style snowfall over the hero: soft round flakes with depth.
// Far flakes are tiny, dim and slow; near flakes are bigger, brighter and faster;
// a few very close ones are large and out of focus, like snow right in front of a lens.
// A slow, shifting breeze pushes everything sideways a little, and each flake
// flutters on its own. Motion is time-based (same speed on 60Hz and 120Hz screens),
// and flakes are kept when the mobile address bar resizes the page.

type Flake = {
  x: number; y: number; r: number; vy: number;
  flutterAmp: number; flutterFreq: number; phase: number;
  drift: number; alpha: number; sprite: number;
};

// A soft round flake: solid core fading to transparent. `softness` 0 = crisp, 1 = fully blurred.
function makeSprite(px: number, softness: number) {
  const c = document.createElement("canvas");
  c.width = c.height = px;
  const g = c.getContext("2d")!;
  const r = px / 2;
  const grad = g.createRadialGradient(r, r, 0, r, r, r);
  const core = 0.5 - softness * 0.42; // where the solid centre ends
  grad.addColorStop(0, "rgba(255,255,255,1)");
  grad.addColorStop(core, "rgba(255,255,255,.95)");
  grad.addColorStop(Math.min(0.98, core + 0.3), `rgba(255,255,255,${0.35 - softness * 0.15})`);
  grad.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, px, px);
  return c;
}

export default function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce") return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    // 0: crisp (far), 1: soft (mid), 2: out of focus (very near)
    const sprites = [makeSprite(Math.round(16 * dpr), 0.1), makeSprite(Math.round(32 * dpr), 0.45), makeSprite(Math.round(64 * dpr), 1)];
    let w = 0, h = 0, flakes: Flake[] = [], raf = 0, last = 0, visible = true;

    const spawn = (anyY: boolean): Flake => {
      const roll = Math.random();
      // ~5% bokeh flakes close to the lens, the rest spread across far and mid depth
      const bokeh = roll < 0.05;
      const depth = bokeh ? 1 : Math.pow(Math.random(), 1.6) * 0.85; // more far flakes than near ones
      const r = bokeh ? 10 + Math.random() * 9 : 1.4 + depth * 5;      // radius in px
      return {
        x: Math.random() * (w + 80) - 40,
        y: anyY ? Math.random() * h : -r * 2 - Math.random() * 40,
        r,
        vy: bokeh ? 70 + Math.random() * 30 : 18 + depth * 52 + Math.random() * 8, // px per second
        flutterAmp: (bokeh ? 18 : 4 + depth * 14) * (0.6 + Math.random() * 0.8),
        flutterFreq: 0.15 + Math.random() * 0.35,
        phase: Math.random() * Math.PI * 2,
        drift: 0.4 + depth * 0.8, // how strongly the breeze moves it (near flakes move more)
        alpha: bokeh ? 0.28 + Math.random() * 0.14 : 0.5 + depth * 0.5,
        sprite: bokeh ? 2 : depth > 0.45 ? 1 : 0,
      };
    };

    const size = () => {
      const rect = canvas.getBoundingClientRect();
      const widthChanged = Math.round(rect.width) !== Math.round(w);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (widthChanged) {
        const count = Math.round(Math.min(120, Math.max(40, (w * h) / 9000)));
        flakes = Array.from({ length: count }, () => spawn(true));
      }
    };

    const frame = (now: number) => {
      const dt = Math.min(0.05, last ? (now - last) / 1000 : 0); // seconds, clamped after tab switches
      last = now;
      const t = now / 1000;
      // slow breeze that rises and falls, never fully stops, mostly drifting one way
      const wind = 6 + Math.sin(t * 0.11) * 10 + Math.sin(t * 0.37 + 1.3) * 5;
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        f.y += f.vy * dt;
        f.x += wind * f.drift * dt;
        if (f.y > h + f.r * 2 + 10) Object.assign(f, spawn(false));
        if (f.x > w + 40) f.x -= w + 80;
        else if (f.x < -40) f.x += w + 80;
        const x = f.x + Math.sin(t * f.flutterFreq * Math.PI * 2 + f.phase) * f.flutterAmp;
        const d = f.r * 2.6; // sprite has a soft edge, so draw a bit larger than the flake
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(sprites[f.sprite], x - d / 2, f.y - d / 2, d, d);
      }
      if (visible) raf = requestAnimationFrame(frame);
    };

    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      cancelAnimationFrame(raf);
      last = 0;
      if (visible) raf = requestAnimationFrame(frame);
    });
    const ro = new ResizeObserver(size);

    size();
    ro.observe(canvas);
    io.observe(canvas);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      ro.disconnect();
    };
  }, []);

  return <canvas ref={ref} className="snow" aria-hidden />;
}
