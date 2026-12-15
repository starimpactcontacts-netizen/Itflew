"use client";

import { useRef, useState } from "react";

// Full-tutorial card: dark panel with soft glowing ripples, grain and a travelling edge light.
// Pressing the button swaps the card to the video, which then uses the phone's own player controls.
export default function FilmPlayer({ src, poster, title, kicker, credit, label }: { src: string; poster: string; title: string; kicker: string; credit: string; label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);

  const play = () => {
    const el = v.current;
    if (!el) return;
    setOn(true);
    el.play().catch(() => setOn(false));
  };

  const rings = [0, 1, 2, 3];

  return (
    <div className={`ftv${on ? " is-on" : ""}`}>
      <div className="ftv-card">
        <video
          ref={v}
          className="ftv-video"
          poster={poster}
          playsInline
          controls={on}
          preload="none"
          aria-label={label}
          onEnded={() => setOn(false)}
        >
          <source src={src} type="video/mp4" />
        </video>

        <div className="ftv-intro" aria-hidden={on}>
          <div className="ftv-fx" aria-hidden>
            <span className="ftv-src ftv-src-top">{rings.map((i) => <i key={i} style={{ ["--i" as string]: i }} />)}</span>
            <span className="ftv-src ftv-src-bot">{rings.map((i) => <i key={i} style={{ ["--i" as string]: i }} />)}</span>
          </div>
          <span className="ftv-grain" aria-hidden />
          <div className="ftv-copy">
            <span className="ftv-kicker">{kicker}</span>
            <h2 className="ftv-title">{title}</h2>
            <p className="ftv-sub">{credit}</p>
            <button type="button" className="ftv-go" onClick={play} tabIndex={on ? -1 : 0}>
              Watch now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
