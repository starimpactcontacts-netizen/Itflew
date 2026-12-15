"use client";

import { useRef, useState } from "react";
import { Yesteryear } from "next/font/google";

const script = Yesteryear({ weight: "400", subsets: ["latin"], display: "swap" });

// Full-tutorial player, old-Hollywood black & white: a curtain under a drifting spotlight,
// a script title card, and the screen hanging on puppet strings. Pressing play claps the slate.
export default function FilmPlayer({ src, poster, title, kicker, credit, label }: { src: string; poster: string; title: string; kicker: string; credit: string; label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [stage, setStage] = useState<"idle" | "clap" | "on">("idle");

  const play = () => {
    const el = v.current;
    if (!el || stage !== "idle") return;
    // keep the play() inside the tap so phones allow sound, then let the slate clap
    el.play().then(() => { el.pause(); el.currentTime = 0; }).catch(() => {});
    setStage("clap");
    window.setTimeout(() => {
      setStage("on");
      el.play().catch(() => setStage("idle"));
    }, 650);
  };

  return (
    <div className={`bw is-${stage}`}>
      <span className="bw-curtain" aria-hidden />
      <span className="bw-spot" aria-hidden />
      <span className="bw-dust" aria-hidden />

      <div className="bw-head">
        <span className="bw-kicker">{kicker}</span>
        <h2 className={`bw-title ${script.className}`}>{title}</h2>
      </div>

      <div className="bw-rig">
        <svg className="bw-strings" viewBox="0 0 100 60" preserveAspectRatio="none" aria-hidden>
          <path d="M30 0 L6 60 M50 0 L50 60 M70 0 L94 60" />
        </svg>

        <div className="bw-screen">
          <video
            ref={v}
            className="bw-video"
            poster={poster}
            playsInline
            controls={stage === "on"}
            preload="none"
            aria-label={label}
            onEnded={() => setStage("idle")}
          >
            <source src={src} type="video/mp4" />
          </video>
          {stage === "idle" && <button type="button" className="bw-hit" onClick={play} aria-label={`Play ${label}`} />}
        </div>

        <button type="button" className="bw-slate-btn" onClick={play} disabled={stage !== "idle"} aria-label={`Roll the film: ${label}`}>
        <svg className="bw-slate" viewBox="0 0 200 170" aria-hidden>
          <defs>
            <pattern id="bwStripe" width="28" height="28" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
              <rect width="14" height="28" fill="#f2f2f2" />
              <rect x="14" width="14" height="28" fill="#111" />
            </pattern>
          </defs>
          <g className="bw-slate-stick">
            <rect x="8" y="10" width="186" height="26" rx="2" fill="url(#bwStripe)" stroke="#111" strokeWidth="3" />
          </g>
          <rect x="8" y="40" width="186" height="22" fill="url(#bwStripe)" stroke="#111" strokeWidth="3" />
          <rect x="8" y="62" width="186" height="100" rx="3" fill="#161616" stroke="#2a2a2a" strokeWidth="2" />
          <circle cx="16" cy="38" r="4" fill="#cfcfcf" />
          <g stroke="#d9d9d9" strokeWidth="1.2" opacity=".85">
            <path d="M14 96 H188 M14 128 H188 M100 62 V160 M144 96 V128" />
          </g>
          <g fill="#e8e8e8" fontFamily="Georgia, serif" letterSpacing="1.5">
            <text x="16" y="75" fontSize="8">PRODUCTION</text>
            <text x="16" y="89" fontSize="11">FLY THREAD</text>
            <text x="106" y="75" fontSize="8">DIRECTOR</text>
            <text x="106" y="89" fontSize="12">IT FLEW!</text>
            <text x="16" y="108" fontSize="8">SCENE</text>
            <text x="16" y="123" fontSize="14">1</text>
            <text x="106" y="108" fontSize="8">TAKE</text>
            <text x="106" y="123" fontSize="14">1</text>
            <text x="150" y="108" fontSize="8">ROLL</text>
            <text x="150" y="123" fontSize="12">3:39</text>
            <text x="16" y="141" fontSize="8">TITLE</text>
            <text x="16" y="155" fontSize="12">THE FULL TUTORIAL</text>
          </g>
        </svg>
        <span className="bw-slate-cue">Tap to roll</span>
        </button>
      </div>

      <p className="bw-sub">{credit}</p>
    </div>
  );
}
