"use client";

import { useRef, useState } from "react";
import GmCarousel from "./GmCarousel";

// Street reactions: silent clips (no audio track) that loop while their card is in the middle
const CLIPS = [
  { src: "/videos/reaction-1.mp4", poster: "/videos/reaction-1-poster.webp", label: "A woman reacts on the street as a trick happens in front of her", text: "Broad daylight on a busy street. She watches it move on its own, and her face does the rest." },
  { src: "/videos/reaction-3.mp4", poster: "/videos/reaction-3-poster.webp", label: "People in a busy square react to a trick", text: "Daytime in a busy square. One small trick, and everyone nearby stops to look." },
  { src: "/videos/reaction-2.mp4", poster: "/videos/reaction-2-poster.webp", label: "A crowd at night reacts to a trick", text: "A night out, a crowd gathers, and nobody can explain what they just saw." },
];

function Clip({ src, poster, label }: { src: string; poster: string; label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const toggle = () => {
    const el = v.current;
    if (!el) return;
    if (el.paused) { el.dataset.held = "0"; el.play().catch(() => {}); }
    else { el.dataset.held = "1"; el.pause(); }
  };
  return (
    <>
      <video ref={v} src={src} poster={poster} muted loop playsInline preload="metadata" data-auto="1" aria-label={label}
        onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} />
      <div className="rx-ctrl">
        <button type="button" onClick={toggle} aria-label={playing ? "Pause video" : "Play video"}>
          {playing
            ? <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><rect x="3" y="3" width="10" height="10" fill="currentColor" /></svg>
            : <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>}
        </button>
        <span aria-label="No sound" role="img">
          <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d="M3 8v4h3l4 3.5v-11L6 8z" fill="currentColor" stroke="none" /><path d="M13.5 7.5l4 5M17.5 7.5l-4 5" /></svg>
        </span>
      </div>
    </>
  );
}

export default function Reactions() {
  return (
    <section className="rx" id="reactions">
      <div className="mx-review-head">
        <p className="mx-review-eyebrow">Reactions</p>
        <h2 className="mx-review-title">Seen on the street</h2>
      </div>
      <GmCarousel ratio="3 / 4" variant="tall" start={1} slides={CLIPS.map((c) => ({ media: <Clip src={c.src} poster={c.poster} label={c.label} />, text: c.text }))} />
    </section>
  );
}
