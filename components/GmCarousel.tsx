"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

// Gentle Monster style card row: the active card sits in the middle with the cards
// either side peeking in, and the text under the row follows the active card.
export type GmSlide = { media: ReactNode; text: string };

export default function GmCarousel({ slides, start = 0, ratio = "16 / 9", variant = "" }: { slides: GmSlide[]; start?: number; ratio?: string; variant?: string }) {
  const rail = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(start);

  const centre = (k: number, smooth: boolean) => {
    const el = rail.current;
    const c = el?.children[k] as HTMLElement | undefined;
    if (el && c) el.scrollTo({ left: c.offsetLeft - (el.clientWidth - c.offsetWidth) / 2, behavior: smooth ? "smooth" : "auto" });
  };

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    centre(start, false);
    let raf = 0;
    const pick = () => {
      raf = 0;
      const mid = el.scrollLeft + el.clientWidth / 2;
      let best = 0, d = Infinity;
      [...el.children].forEach((c, k) => {
        const h = c as HTMLElement;
        const dd = Math.abs(h.offsetLeft + h.offsetWidth / 2 - mid);
        if (dd < d) { d = dd; best = k; }
      });
      setOn(best);
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(pick); };
    el.addEventListener("scroll", onScroll, { passive: true });
    const onResize = () => centre(on, false);
    window.addEventListener("resize", onResize);
    return () => { el.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onResize); cancelAnimationFrame(raf); };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // a video stops when its card leaves the middle; looping clips (data-auto) start when theirs arrives
  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    [...el.children].forEach((c, k) => {
      c.querySelectorAll("video").forEach((v) => {
        if (k !== on) v.pause();
        else if (v.dataset.auto === "1" && v.dataset.held !== "1") v.play().catch(() => {});
      });
    });
  }, [on]);

  return (
    <div className={`gmc${variant ? ` gmc-${variant}` : ""}`}>
      <div className="gmc-rail" ref={rail}>
        {slides.map((s, k) => (
          <div
            key={k}
            className={`gmc-card${k === on ? " is-on" : ""}`}
            style={{ aspectRatio: ratio }}
            onClickCapture={(e) => { if (k !== on) { e.preventDefault(); e.stopPropagation(); centre(k, true); } }}
          >
            {s.media}
          </div>
        ))}
      </div>
      <p className="gmc-text" key={on}>{slides[on]?.text}</p>
    </div>
  );
}
