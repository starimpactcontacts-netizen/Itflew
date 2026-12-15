"use client";

import { useRef, useState } from "react";

// Full-tutorial player, black & white picture-house style. The player itself is the clapperboard:
// clapper sticks sit on top of the screen, the cells under it are the slate. Tap it, it claps, the film rolls.
export default function FilmPlayer({ src, poster, title, kicker, credit, label }: { src: string; poster: string; title: string; kicker: string; credit: string; label: string }) {
  const v = useRef<HTMLVideoElement>(null);
  const [stage, setStage] = useState<"idle" | "clap" | "on">("idle");

  const play = () => {
    const el = v.current;
    if (!el || stage !== "idle") return;
    // start inside the tap so the phone allows sound, hold it during the clap, then roll
    el.play().then(() => { if (el.currentTime < 1) el.pause(); }).catch(() => {});
    setStage("clap");
    window.setTimeout(() => {
      setStage("on");
      el.currentTime = 0;
      el.play().catch(() => setStage("idle"));
    }, 620);
  };

  return (
    <div className={`bw is-${stage}`}>
      <span className="bw-dust" aria-hidden />

      <div className="bw-head">
        <span className="bw-kicker">{kicker}</span>
        <h2 className="bw-title">{title}</h2>
      </div>

      <div className="bw-board">
        <div className="bw-sticks" aria-hidden>
          <img className="bw-stick-top" src="/videos/clap-top.webp" alt="" width={900} height={113} />
          <img className="bw-stick-bot" src="/videos/clap-bot.webp" alt="" width={900} height={113} />
        </div>

        <div className="bw-slate">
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
          </div>
          <dl className="bw-cells">
            <div><dt>Scene</dt><dd>1</dd></div>
            <div><dt>Take</dt><dd>1</dd></div>
            <div><dt>Roll</dt><dd>3:39</dd></div>
          </dl>
        </div>

        {stage !== "on" && (
          <button type="button" className="bw-hit" onClick={play} aria-label={`Roll the film: ${label}`}>
            <span className="bw-cue">Tap to roll</span>
          </button>
        )}
      </div>

      <p className="bw-sub">{credit}</p>
    </div>
  );
}
