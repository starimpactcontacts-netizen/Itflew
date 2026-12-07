"use client";

import { useEffect, useRef, useState } from "react";

// Real filmed snowfall (white snow shot against black) laid over the hero with a
// "screen" blend, so only the snow shows and the black disappears.
// Seamless 16s loop. Paused while the hero is off-screen; skipped entirely for
// visitors who ask for reduced motion.
export default function Snow() {
  const ref = useRef<HTMLVideoElement>(null);
  const [on, setOn] = useState(false);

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
    return () => io.disconnect();
  }, [on]);

  if (!on) return null;
  return (
    <video
      ref={ref}
      className="snow"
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
