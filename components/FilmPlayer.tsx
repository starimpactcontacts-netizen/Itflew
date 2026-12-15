"use client";

import { useRef, useState } from "react";

// Full-tutorial player in an 80s VHS style: tape-sleeve card with retro stripes, and a CRT screen
// with scanlines, a rolling tracking band, slight colour bleed and a "PLAY" on-screen display.
export default function FilmPlayer({ src, poster, title, kicker, credit, label }: { src: string; poster: string; title: string; kicker: string; credit: string; label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);

  const play = () => {
    const el = v.current;
    if (!el) return;
    setOn(true);
    el.play().catch(() => setOn(false));
  };

  return (
    <div className={`vhs${on ? " is-on" : ""}`}>
      <div className="vhs-sleeve">
        <div className="vhs-head">
          <span className="vhs-kicker">{kicker}</span>
          <h2 className="vhs-title">{title}</h2>
          <p className="vhs-sub">{credit}</p>
        </div>

        <div className="vhs-stripes" aria-hidden><i /><i /><i /><i /><i /></div>

        <div className="vhs-crt">
          <video
            ref={v}
            className="vhs-video"
            poster={poster}
            playsInline
            controls={on}
            preload="none"
            aria-label={label}
            onEnded={() => setOn(false)}
          >
            <source src={src} type="video/mp4" />
          </video>
          <span className="vhs-scan" aria-hidden />
          <span className="vhs-roll" aria-hidden />
          <span className="vhs-glass" aria-hidden />
          <span className="vhs-osd" aria-hidden>{on ? "PLAY ▶" : "STOP ■"}</span>
          {!on && (
            <button type="button" className="vhs-play" onClick={play} aria-label={`Play ${label}`}>
              <span>Play tape</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
