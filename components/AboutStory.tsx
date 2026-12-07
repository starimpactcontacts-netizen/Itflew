"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

export type Chapter = { id: string; label: string; img?: { src: string; alt: string; w: number; h: number; pos?: string }; body: string[] };

export function AboutHero() {
  const v = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);
  const toggle = () => {
    const el = v.current;
    if (!el) return;
    if (el.paused) { el.play(); setPaused(false); } else { el.pause(); setPaused(true); }
  };
  return (
    <section className="as-hero">
      <video ref={v} src="/videos/tutorial-web.mp4" poster="/videos/tutorial-poster.webp" autoPlay muted loop playsInline preload="metadata" aria-label="Fly Thread making a can float" />
      <button type="button" className="as-pause" onClick={toggle} aria-label={paused ? "Play video" : "Pause video"}>
        {paused ? (
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M8 5v14l11-7z" fill="currentColor" /></svg>
        ) : (
          <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M8 4v16M16 4v16" stroke="currentColor" strokeWidth="1.6" /></svg>
        )}
      </button>
    </section>
  );
}

export function AboutTimeline({ chapters }: { chapters: Chapter[] }) {
  const [cur, setCur] = useState(-1);
  const [open, setOpen] = useState(false);
  const [prog, setProg] = useState(0);
  const wrap = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onScroll = () => {
      const w = wrap.current;
      if (!w) return;
      const line = window.innerHeight * 0.35;
      let idx = -1;
      chapters.forEach((c, i) => {
        const el = document.getElementById(c.id);
        if (el && el.getBoundingClientRect().top < line) idx = i;
      });
      setCur(idx);
      const r = w.getBoundingClientRect();
      const p = (line - r.top) / Math.max(1, r.height);
      setProg(Math.min(1, Math.max(0, p)));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => { window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", onScroll); };
  }, [chapters]);

  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <div className="as-tl" ref={wrap}>
      <div className="as-bar">
        <button type="button" className={`as-bar-btn${open ? " is-open" : ""}`} onClick={() => setOpen(!open)} aria-expanded={open}>
          <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M5 9l7 7 7-7" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
          <span>{cur < 0 ? "Timeline" : chapters[cur].label}</span>
        </button>
        <span className="as-prog" style={{ transform: `scaleX(${prog})` }} aria-hidden />
        {open && (
          <ol className="as-menu">
            {chapters.map((c, i) => (
              <li key={c.id}>
                <button type="button" className={i === cur ? "is-cur" : ""} onClick={() => go(c.id)}>{c.label}</button>
              </li>
            ))}
          </ol>
        )}
      </div>

      <header className="as-intro">
        <p>The It Flew! Story</p>
        <h1>Magic Without The Learning Curve</h1>
      </header>

      {chapters.map((c) => (
        <section className="as-ch" id={c.id} key={c.id}>
          {c.img && (
            <div className="as-media">
              <Image src={c.img.src} alt={c.img.alt} width={c.img.w} height={c.img.h} unoptimized style={c.img.pos ? { objectPosition: c.img.pos } : undefined} />
              <span className="as-label">{c.label}</span>
            </div>
          )}
          <div className="as-body">
            {!c.img && <h2 className="as-label-plain">{c.label}</h2>}
            {c.body.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </section>
      ))}
    </div>
  );
}
