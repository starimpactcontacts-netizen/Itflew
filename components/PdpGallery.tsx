"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import Inspector from "./Inspector";

// Product photos: 3:4, subject centred, 2x super-resolved (see public/product).
// dims: measuring lines drawn over the photo, in the photo's own pixel coordinates
export type Dim = { x1: number; y1: number; x2: number; y2: number; label: string; lx: number; ly: number; rot?: number };
// callout: a circle around part of the photo with a leader line to a label
export type Callout = { cx: number; cy: number; r: number; text: string; tx: number; ty: number; line: [number, number][] };
export type Shot = { src: string; alt: string; w: number; h: number; bg: string; fit?: "cover" | "contain"; dims?: Dim[]; callout?: Callout };

function CalloutSvg({ c, w, h }: { c: Callout; w: number; h: number }) {
  const circ = 2 * Math.PI * c.r;
  const lineLen = c.line.slice(1).reduce((t, [x, y], n) => t + Math.hypot(x - c.line[n][0], y - c.line[n][1]), 0);
  return (
    <svg className="pg-dims pg-call" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      <g className="pg-call-spin" style={{ transformOrigin: `${c.cx}px ${c.cy}px` }}>
        <circle className="pg-call-dash" cx={c.cx} cy={c.cy} r={c.r + 26} />
      </g>
      <circle className="pg-call-ring" cx={c.cx} cy={c.cy} r={c.r} style={{ strokeDasharray: circ, strokeDashoffset: circ }} transform={`rotate(-110 ${c.cx} ${c.cy})`} />
      <polyline className="pg-call-line" points={c.line.map((p) => p.join(",")).join(" ")} style={{ strokeDasharray: lineLen, strokeDashoffset: lineLen }} />
      <text className="pg-call-text" x={c.tx} y={c.ty} textAnchor="middle">{c.text}</text>
    </svg>
  );
}

function Dims({ dims, w, h }: { dims: Dim[]; w: number; h: number }) {
  return (
    <svg className="pg-dims" viewBox={`0 0 ${w} ${h}`} preserveAspectRatio="xMidYMid slice" aria-hidden>
      {dims.map((d, n) => {
        const len = Math.hypot(d.x2 - d.x1, d.y2 - d.y1);
        const ux = (d.x2 - d.x1) / len, uy = (d.y2 - d.y1) / len;
        const t = 9; // end tick half-length, perpendicular to the line
        const tick = (x: number, y: number) => `M${x - uy * t} ${y + ux * t}L${x + uy * t} ${y - ux * t}`;
        const delay = 0.35 + n * 0.45;
        return (
          <g key={n} style={{ ["--d" as string]: `${delay}s` }}>
            <path className="pg-dim-tick" d={tick(d.x1, d.y1) + tick(d.x2, d.y2)} />
            <path className="pg-dim-line" d={`M${d.x1} ${d.y1}L${d.x2} ${d.y2}`} style={{ strokeDasharray: len, strokeDashoffset: len }} />
            <text className="pg-dim-label" x={d.lx} y={d.ly} transform={d.rot ? `rotate(${d.rot} ${d.lx} ${d.ly})` : undefined} textAnchor="middle" dominantBaseline="middle">{d.label}</text>
          </g>
        );
      })}
    </svg>
  );
}

const THREAD_SHOTS: Shot[] = [
  { src: "/product/reel-three-v1-w.webp", alt: "Three Fly Thread Mini reels with clips and invisible thread, the Buy 1, Get 3 pack", w: 896, h: 1200, bg: "#ffffff" },
  { src: "/product/reel-close-v1-w.webp", alt: "Fly Thread Mini close-up: clip, thread spool and the bead on the invisible thread", w: 896, h: 1200, bg: "#ffffff" },
  { src: "/product/reel-jacket-v2.webp", alt: "Fly Thread Mini clipped inside a jacket, thread running down the lining", w: 1792, h: 2390, bg: "linear-gradient(90deg,#1b1d2c 50%,#131217 50%)" },
];

// Swipe seam: each photo's edge acts as a glass bevel BEVEL px wide. Inside the bevel the photo is
// squeezed toward its own edge (each column reaches PULL px further into its own photo at the rim,
// easing to nothing at the inner side), the way the edge of a glass pane bends what is behind it.
const BEVEL = 16;
const PULL = 22;
const SEAM_W = BEVEL * 2;
const SLICE = 2;
const lens = (x: number) => {
  const t = Math.min(1, Math.abs(x - BEVEL) / BEVEL); // 0 at the line between photos, 1 at the inner side
  const k = PULL * Math.pow(1 - t, 2.4);
  return x < BEVEL ? -k : k;
};
// per column: where its picture starts, and how much it is squeezed (scaled, so it stays smooth)
const LENS = Array.from({ length: SEAM_W / SLICE }, (_, n) => {
  const x = n * SLICE;
  const squeeze = 1 + (lens(x + SLICE) - lens(x)) / SLICE;
  return { at: x + lens(x), scale: 1 / squeeze };
});

export default function PdpGallery({ shots = THREAD_SHOTS, video = false, badge = "" }: { shots?: Shot[]; video?: boolean; badge?: string }) {
  const SHOTS = shots;
  // the tutorial clip sits second in the gallery so it's seen right away
  const SLIDES: (Shot | "video")[] = video ? [SHOTS[0], "video", ...SHOTS.slice(1)] : SHOTS;
  const vid = useRef<HTMLVideoElement>(null);
  const [muted, setMuted] = useState(true);
  const [paused, setPaused] = useState(false);
  const userPaused = useRef(false);
  const rail = useRef<HTMLDivElement>(null);
  const seam = useRef<HTMLSpanElement>(null);
  const dots = useRef<HTMLDivElement>(null);
  const [i, setI] = useState(0);
  const [open, setOpen] = useState(false);
  // laptop zoom: click a photo to zoom into that spot, move to pan, click again to zoom out
  const [zoom, setZoom] = useState<{ k: number; x: number; y: number } | null>(null);
  const finePointer = () => typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const spot = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 };
  };
  const onShot = (k: number, e: React.MouseEvent<HTMLElement>) => {
    if (!finePointer()) return setOpen(true);
    setZoom((z) => (z && z.k === k ? null : { k, ...spot(e) }));
  };

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    // While swiping, the dot pill stretches smoothly from one dot to the next, following the finger.
    // (The photos themselves move with the phone's own native scrolling, so the swipe never lags.)
    let raf = 0;
    const paint = () => {
      raf = 0;
      const w = el.clientWidth;
      if (!w || el.scrollWidth <= w + 1) return; // stacked layout (desktop): nothing to animate
      const p = el.scrollLeft / w;
      // Glass seam: a clear lens riding the line between two photos while swiping. Each thin slice
      // shows the photos underneath, pulled outward toward the rim the way thick glass bends light.
      const g = seam.current;
      if (g) {
        const f = p - Math.floor(p);
        const live = f > 0.004 && f < 0.996;
        g.style.opacity = live ? "1" : "0";
        g.style.setProperty("--rw", `${w}px`);
        if (live) {
          const x0 = (1 - f) * w - SEAM_W / 2;
          g.style.transform = `translate3d(${x0.toFixed(1)}px,0,0)`;
          g.querySelectorAll<HTMLElement>(".pg-seam-film").forEach((film, n) => {
            film.style.transform = `scaleX(${LENS[n].scale.toFixed(4)}) translate3d(${(-(el.scrollLeft + x0 + LENS[n].at)).toFixed(2)}px,0,0)`;
          });
        }
      }
      dots.current?.querySelectorAll("button").forEach((b, k) => {
        const t = Math.max(0, 1 - Math.abs(p - k)); // 1 on the current photo, 0 away from it
        b.style.width = `${5 + 13 * t}px`;
        b.style.background = `rgba(17,17,17,${(0.32 + 0.68 * t).toFixed(3)})`;
      });
    };
    const on = () => {
      setI(Math.round(el.scrollLeft / el.clientWidth));
      if (!raf) raf = requestAnimationFrame(paint);
    };
    paint();
    // deep link from the home page cards, e.g. ?view=jacket
    const view = new URLSearchParams(window.location.search).get("view");
    const target = view === "jacket" && SHOTS[2] ? SLIDES.indexOf(SHOTS[2]) : view === "video" ? SLIDES.indexOf("video") : -1;
    if (target > 0) requestAnimationFrame(() => { el.scrollTo({ left: target * el.clientWidth }); setI(target); });
    el.addEventListener("scroll", on, { passive: true });
    return () => { el.removeEventListener("scroll", on); cancelAnimationFrame(raf); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    const show = () => {
      const el = rail.current;
      if (!el) return;
      window.scrollTo({ top: 0, behavior: "smooth" });
      const k = SLIDES.indexOf("video");
      if (k < 0) { document.getElementById("tutorial")?.scrollIntoView({ behavior: "smooth" }); return; }
      el.scrollTo({ left: k * el.clientWidth, behavior: "smooth" });
      setI(k);
      userPaused.current = false;
      vid.current?.play().catch(() => {});
    };
    window.addEventListener("itflew:show-video", show);
    return () => window.removeEventListener("itflew:show-video", show);
  }, []);

  useEffect(() => {
    const v = vid.current;
    if (!v) return;
    if (SLIDES[i] !== "video") v.pause();
    else if (!userPaused.current) v.play().catch(() => {});
  }, [i]);

  // don't keep decoding the clip once the gallery is scrolled off screen
  useEffect(() => {
    const v = vid.current;
    const box = rail.current;
    if (!v || !box) return;
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) v.pause();
      else if (SLIDES[Math.round(box.scrollLeft / box.clientWidth)] === "video" && !userPaused.current) v.play().catch(() => {});
    }, { threshold: 0.25 });
    io.observe(box);
    return () => io.disconnect();
  }, []);

  const toggle = () => {
    const v = vid.current;
    if (!v) return;
    if (v.paused) {
      userPaused.current = false;
      v.play().catch(() => {});
    } else {
      userPaused.current = true;
      v.pause();
    }
  };

  const go = (d: number) => {
    const el = rail.current;
    if (!el) return;
    const n = (i + d + SLIDES.length) % SLIDES.length;
    el.scrollTo({ left: n * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="pg">
      <span className="pg-seam" ref={seam} aria-hidden>
        {LENS.map((_, n) => (
          <span key={n} className="pg-seam-slice" style={{ left: n * SLICE, width: SLICE }}>
            <span className="pg-seam-film">
              {SLIDES.map((sl, k) =>
                sl === "video" ? (
                  <span key="v" className="pg-seam-pic" style={{ background: "#000" }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/videos/tutorial-poster.webp" alt="" style={{ objectFit: "contain" }} />
                  </span>
                ) : (
                  <span key={k} className="pg-seam-pic" style={{ background: sl.bg }}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={sl.src} alt="" style={{ objectFit: sl.fit ?? "cover" }} />
                  </span>
                )
              )}
            </span>
          </span>
        ))}
      </span>
      <div className="pg-rail" ref={rail}>
        {SLIDES.map((s, k) =>
          s === "video" ? (
            <div key="video" className="pg-slide pg-video">
              <video
                ref={vid}
                src="/videos/tutorial-web.mp4"
                poster="/videos/tutorial-poster.webp"
                muted={muted}
                loop
                playsInline
                autoPlay
                preload="auto"
                className="pg-img"
                onPlay={() => setPaused(false)}
                onPause={() => setPaused(true)}
                aria-label="Fly Thread in action: the can rises into the hands"
              />
              <button className={`pg-play${paused ? " is-paused" : ""}`} onClick={toggle} aria-label={paused ? "Play video" : "Pause video"}>
                <span className="pg-play-icon" aria-hidden>
                  {paused ? (
                    <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M8 5.5v13l11-6.5z" /></svg>
                  ) : (
                    <svg viewBox="0 0 24 24" width="26" height="26" fill="currentColor"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" /></svg>
                  )}
                </span>
              </button>
              <button className="pg-sound" onClick={() => setMuted((m) => !m)} aria-label={muted ? "Turn sound on" : "Turn sound off"}>
                {muted ? (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 9h4l5-4v14l-5-4H4zM17 9l4 6M21 9l-4 6" /></svg>
                ) : (
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M4 9h4l5-4v14l-5-4H4zM17 8a5 5 0 0 1 0 8M19.5 5.5a8.5 8.5 0 0 1 0 13" /></svg>
                )}
              </button>
            </div>
          ) : (
            <div
              key={s.src}
              className={`pg-slide pg-zoomable${/^#fff(fff)?$/i.test(s.bg) ? " pg-soft" : ""}${zoom?.k === k ? " is-zoomed" : ""}`}
              style={{ background: s.bg, backgroundColor: s.bg.match(/#[0-9a-f]{6}/i)?.[0] }}
              role="button"
              tabIndex={0}
              onClick={(e) => onShot(k, e)}
              onMouseMove={(e) => zoom?.k === k && setZoom({ k, ...spot(e) })}
              onMouseLeave={() => zoom?.k === k && setZoom(null)}
              onKeyDown={(e) => e.key === "Enter" && setOpen(true)}
              aria-label={`Zoom image ${SHOTS.indexOf(s) + 1}`}
            >
              <Image
                src={s.src}
                alt={s.alt}
                width={s.w}
                height={s.h}
                unoptimized
                priority={k === 0}
                className="pg-img"
                style={{ objectFit: s.fit ?? "cover", ...(zoom?.k === k ? { transform: "scale(2.4)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : {}) }}
              />
              {s.dims && i === k && zoom?.k !== k && <Dims dims={s.dims} w={s.w} h={s.h} />}
              {s.callout && i === k && zoom?.k !== k && <CalloutSvg c={s.callout} w={s.w} h={s.h} />}
            </div>
          )
        )}
      </div>
      {badge && <span className="pg-new pg-offer">{badge}</span>}
      <button className="pg-zoom" aria-label="Inspect and zoom" onClick={() => setOpen(true)} hidden={SLIDES[i] === "video"}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="10.5" cy="10.5" r="6.5" />
          <path d="M15.5 15.5L21 21M10.5 7.5v6M7.5 10.5h6" />
        </svg>
      </button>
      <button className="pg-next" aria-label="Next image" onClick={() => go(1)}>
        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M9 4l8 8-8 8" /></svg>
      </button>
      {SLIDES.length > 1 && (
        <div className="pg-dots" ref={dots} role="tablist" aria-label="Photos">
          {SLIDES.map((_, k) => (
            <button
              key={k}
              type="button"
              role="tab"
              aria-selected={k === i}
              aria-label={`Photo ${k + 1} of ${SLIDES.length}`}
              className={k === i ? "is-on" : ""}
              onClick={() => { const el = rail.current; if (el) { el.scrollTo({ left: k * el.clientWidth, behavior: "smooth" }); setI(k); } }}
            />
          ))}
        </div>
      )}
      {open && <Inspector images={SHOTS} start={Math.max(0, SHOTS.indexOf(SLIDES[i] as Shot))} onClose={() => setOpen(false)} />}
    </div>
  );
}
