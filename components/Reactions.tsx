"use client";

import { useEffect, useRef, useState } from "react";
import GmCarousel from "./GmCarousel";

// Street reactions: silent clips (no audio track) that loop while their card is in the middle
const CLIPS = [
  { src: "/videos/reaction-1.mp4", poster: "/videos/reaction-1-poster.webp", label: "A woman reacts on the street as a trick happens in front of her", tag: "Broad daylight,", text: "Broad daylight on a busy street. She watches it move on its own, and her face does the rest." },
  { src: "/videos/reaction-3.mp4", poster: "/videos/reaction-3-poster.webp", label: "People in a busy square react to a trick", tag: "Busy square,", text: "Daytime in a busy square. One small trick, and everyone nearby stops to look." },
  { src: "/videos/reaction-2.mp4", poster: "/videos/reaction-2-poster.webp", label: "A crowd at night reacts to a trick", tag: "Night out,", text: "A night out, a crowd gathers, and nobody can explain what they just saw." },
];

// caption types in word by word while the clip plays, like live subtitles
function LiveTag({ text, run }: { text: string; run: boolean }) {
  const words = text.split(" ");
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!run) return;
    setN(0);
    let k = 0;
    const id = window.setInterval(() => { k += 1; setN(k); if (k >= words.length) window.clearInterval(id); }, 380);
    return () => window.clearInterval(id);
  }, [run, text]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div className="rx-tag" aria-hidden>
      <span className="rx-badge">
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden><path d="M12 2.5c.5 4.9 4.6 9 9.5 9.5-4.9.5-9 4.6-9.5 9.5-.5-4.9-4.6-9-9.5-9.5 4.9-.5 9-4.6 9.5-9.5z" fill="currentColor" /></svg>
      </span>
      <span className="rx-words">{words.slice(0, n).join(" ")}</span>
    </div>
  );
}

function Clip({ src, poster, label, tag }: { src: string; poster: string; label: string; tag: string }) {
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
      <LiveTag text={tag} run={playing} />
      <div className="rx-ctrl">
        <button type="button" onClick={toggle} aria-label={playing ? "Pause video" : "Play video"}>
          {playing
            ? <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden><rect x="2" y="2" width="12" height="12" fill="currentColor" /></svg>
            : <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden><path d="M3 1.5v13l11-6.5z" fill="currentColor" /></svg>}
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
      <GmCarousel ratio="3 / 4" variant="tall" start={1} slides={CLIPS.map((c) => ({ media: <Clip src={c.src} poster={c.poster} label={c.label} tag={c.tag} />, text: c.text }))} />
    </section>
  );
}
