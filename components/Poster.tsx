import Image from "next/image";

// Retro magic-poster sunburst behind the cut-out hand. Pure SVG so it stays crisp.
const RAYS = 56;
const CX = 300;
const CY = 330; // burst centre sits just above the reel
const R = 1200;

// storm blues and icy whites from the hero art
const COLORS = ["#b22423", "#ffffff", "#1f3a6b", "#ffffff"];

function rays() {
  const step = (Math.PI * 2) / RAYS;
  return Array.from({ length: RAYS }, (_, i) => {
    const a0 = i * step - Math.PI / 2;
    const a1 = a0 + step;
    const p = (a: number) => `${(CX + R * Math.cos(a)).toFixed(1)},${(CY + R * Math.sin(a)).toFixed(1)}`;
    return <polygon key={i} points={`${CX},${CY} ${p(a0)} ${p(a1)}`} fill={COLORS[i % 4]} />;
  });
}

export default function Poster({ priority = false, className = "" }: { priority?: boolean; className?: string }) {
  return (
    <div className={`poster ${className}`}>
      <svg className="poster-bg" viewBox="0 0 600 750" preserveAspectRatio="xMidYMid slice" aria-hidden>
        <defs>
          <radialGradient id="glow" cx={CX / 600} cy={CY / 750} r="0.55">
            <stop offset="0" stopColor="#ffffff" stopOpacity=".95" />
            <stop offset=".35" stopColor="#ffffff" stopOpacity=".35" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </radialGradient>
          <filter id="wear" x="0" y="0" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="3" seed="11" />
            <feColorMatrix values="0 0 0 0 0.97  0 0 0 0 0.92  0 0 0 0 0.79  0 0 0 22 -14.6" />
          </filter>
        </defs>
        <g className="poster-rays">{rays()}</g>
        <rect width="600" height="750" fill="url(#glow)" />
        <rect width="600" height="750" filter="url(#wear)" opacity="0" />
      </svg>
      <Image
        className="poster-hand"
        src="/itr-hand.webp"
        alt="A red-gloved hand holding Fly Thread"
        width={412}
        height={947}
        priority={priority}
        unoptimized
      />
    </div>
  );
}
