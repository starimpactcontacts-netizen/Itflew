"use client";

import { useRef, useState } from "react";

// Full-tutorial player as a screen-printed poster: cream paper, stippled red sunburst,
// misprinted title, and the video set in a strip of film.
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
    <div className={`sp${on ? " is-on" : ""}`}>
      <span className="sp-burst" aria-hidden />
      <span className="sp-paper" aria-hidden />

      <div className="sp-head">
        <span className="sp-kicker">{kicker}</span>
        <h2 className="sp-title">{title}</h2>
      </div>

      <div className="sp-strip">
        <div className="sp-screen">
          <video
            ref={v}
            className="sp-video"
            poster={poster}
            playsInline
            controls={on}
            preload="none"
            aria-label={label}
            onEnded={() => setOn(false)}
          >
            <source src={src} type="video/mp4" />
          </video>
          {!on && (
            <button type="button" className="sp-play" onClick={play} aria-label={`Play ${label}`}>
              <span className="sp-play-dot"><svg viewBox="0 0 24 24" width="26" height="26" aria-hidden><path d="M8 5v14l11-7z" fill="currentColor" /></svg></span>
            </button>
          )}
        </div>
      </div>

      <p className="sp-sub">{credit}</p>
    </div>
  );
}
