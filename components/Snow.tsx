"use client";

import { useEffect, useRef, useState } from "react";

// Real filmed snowfall (white snow shot against black) laid over the hero with a
// "screen" blend, so only the snow shows and the black disappears.
// Seamless 16s loop. Paused while the hero is off-screen; skipped entirely for
// visitors who ask for reduced motion.
export default function Snow() {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);
  // stays invisible until frames are really moving, so a phone that blocks autoplay
  // (e.g. iPhone Low Power Mode) never shows a frozen frame or a play button
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.documentElement.dataset.motion === "reduce";
    if (!reduce) setOn(true);
  }, []);

  useEffect(() => {
    const v = ref.current;
    if (!on || !v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    });
    io.observe(v);
    // if autoplay was blocked, the first tap or scroll anywhere is allowed to start it
    const kick = () => { if (v.paused) v.play().catch(() => {}); };
    window.addEventListener("touchstart", kick, { once: true, passive: true });
    window.addEventListener("pointerdown", kick, { once: true });
    return () => {
      io.disconnect();
      window.removeEventListener("touchstart", kick);
      window.removeEventListener("pointerdown", kick);
    };
  }, [on]);

  if (!on) return null;
  return (
    <video
      ref={ref}
      className={playing ? "snow is-playing" : "snow"}
      onPlaying={() => setPlaying(true)}
      controls={false}
      src="/snow.mp4"
      autoPlay
      muted
      loop
      playsInline
      preload="auto"
      aria-hidden
      tabIndex={-1}
      disablePictureInPicture
    />
  );
}
