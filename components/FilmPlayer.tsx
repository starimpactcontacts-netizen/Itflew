"use client";

import { useEffect, useRef, useState } from "react";
import { Rye, Pinyon_Script } from "next/font/google";

const rye = Rye({ weight: "400", subsets: ["latin"], display: "swap", variable: "--f-rye" });
const script = Pinyon_Script({ weight: "400", subsets: ["latin"], display: "swap", variable: "--f-script" });

// Classic-cinema player for the vintage-style tutorial: film-strip frame, grain and flicker,
// a 3-2-1 film leader before it rolls, and lilac title-card controls.
const fmt = (t: number) => {
  if (!isFinite(t) || t < 0) t = 0;
  const m = Math.floor(t / 60), s = Math.floor(t % 60);
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
};

export default function FilmPlayer({ src, poster, title, kicker, credit, label }: { src: string; poster: string; title: string; kicker: string; credit: string; label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [stage, setStage] = useState<"idle" | "leader" | "rolling">("idle");
  const [count, setCount] = useState(3);
  const [playing, setPlaying] = useState(false);
  const [t, setT] = useState(0);
  const [dur, setDur] = useState(0);
  const [muted, setMuted] = useState(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  const roll = () => {
    const el = v.current;
    if (!el) return;
    // Unlock playback inside the tap (iPhone only lets a tap start sound), then run the leader.
    el.muted = muted;
    el.play().then(() => el.pause()).catch(() => {});
    setStage("leader");
    setCount(3);
    [1, 2].forEach((k) => timers.current.push(window.setTimeout(() => setCount(3 - k), k * 800)));
    timers.current.push(window.setTimeout(() => {
      el.currentTime = 0;
      el.play().catch(() => setStage("idle"));
      setStage("rolling");
    }, 2400));
  };

  const toggle = () => {
    const el = v.current;
    if (!el) return;
    if (stage !== "rolling") return roll();
    if (el.paused) el.play().catch(() => {}); else el.pause();
  };

  const seek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const el = v.current;
    if (el && dur) el.currentTime = (Number(e.target.value) / 1000) * dur;
  };

  const full = () => {
    const el = v.current as (HTMLVideoElement & { webkitEnterFullscreen?: () => void }) | null;
    if (!el) return;
    if (el.requestFullscreen) el.requestFullscreen().catch(() => el.webkitEnterFullscreen?.());
    else el.webkitEnterFullscreen?.();
  };

  return (
    <div className={`film ${rye.variable} ${script.variable}`}>
      <span className="film-swirl" aria-hidden />
      <div className="film-head">
        <span className="film-kicker"><span>{kicker}</span></span>
        <h2 className="film-title">{title}</h2>
        <span className="film-credit"><span>{credit}</span></span>
      </div>

      <div className="film-marquee">

      <div className={`film-screen is-${stage}${playing ? " is-playing" : ""}`}>
        <video
          ref={v}
          className="film-video"
          poster={poster}
          playsInline
          preload="none"
          aria-label={label}
          onClick={toggle}
          onPlay={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onEnded={() => { setPlaying(false); setStage("idle"); }}
          onTimeUpdate={(e) => setT(e.currentTarget.currentTime)}
          onLoadedMetadata={(e) => setDur(e.currentTarget.duration)}
        >
          <source src={src} type="video/mp4" />
        </video>
        <span className="film-grain" aria-hidden />
        <span className="film-vignette" aria-hidden />

        {stage === "idle" && (
          <button type="button" className="film-roll" onClick={roll} aria-label={`Play ${label}`}>
            <span className="film-roll-badge">
              <svg className="film-roll-words" viewBox="0 0 120 120" aria-hidden>
                <defs><path id="filmRollArc" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0" /></defs>
                <text><textPath href="#filmRollArc">ROLL THE FILM ✦ ROLL THE FILM ✦ </textPath></text>
              </svg>
              <span className="film-roll-dot"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg></span>
            </span>
          </button>
        )}

        {stage === "leader" && (
          <div className="film-leader" aria-hidden>
            <span className="film-leader-sweep" key={count} />
            <span className="film-leader-cross" />
            <span className="film-leader-ring" />
            <span className="film-leader-n">{count}</span>
          </div>
        )}
      </div>
      </div>

      <div className="film-bar">
        <button type="button" className="film-btn" onClick={toggle} aria-label={playing ? "Pause" : "Play"}>
          {playing
            ? <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" fill="currentColor" /></svg>
            : <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M8 5.5v13l10.5-6.5z" fill="currentColor" /></svg>}
        </button>
        <span className="film-time" translate="no">{fmt(t)}</span>
        <input
          className="film-seek"
          type="range"
          min={0}
          max={1000}
          value={dur ? Math.round((t / dur) * 1000) : 0}
          onChange={seek}
          aria-label="Seek"
          style={{ ["--p" as string]: `${dur ? (t / dur) * 100 : 0}%` }}
        />
        <span className="film-time" translate="no">{fmt(dur || 219)}</span>
        <button type="button" className="film-btn" onClick={() => { const el = v.current; const m = !muted; setMuted(m); if (el) el.muted = m; }} aria-label={muted ? "Sound on" : "Sound off"}>
          {muted
            ? <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" stroke="none" /><path d="M16 9.5l5 5M21 9.5l-5 5" /></svg>
            : <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 9.5h3.5L12 6v12l-4.5-3.5H4z" fill="currentColor" stroke="none" /><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" /></svg>}
        </button>
        <button type="button" className="film-btn" onClick={full} aria-label="Full screen">
          <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" /></svg>
        </button>
      </div>
    </div>
  );
}
