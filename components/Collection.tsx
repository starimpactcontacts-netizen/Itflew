"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import Poster from "./Poster";
import { ITR, RING, PRO } from "@/lib/products";

type Slide = { key: string; tag?: string; name: React.ReactNode; desc: string; price?: number; href: string; media: React.ReactNode };

const SLIDES: Slide[] = [
  {
    key: "fly-thread-pro",
    name: "Fly Thread Pro",
    desc: "Make the can fly.",
    price: PRO.price,
    href: "/products/fly-thread-pro",
    media: (
      <Image
        className="cover"
        src="/product/fly-thread-pro-1.webp"
        alt="Fly Thread Pro, a compact black rig held in both hands"
        width={843}
        height={1264}
        unoptimized
      />
    ),
  },
  {
    key: "thread",
    name: "Fly Thread Mini",
    desc: "Rings, cards and bills that float.",
    price: ITR.price,
    href: "/products/fly-thread",
    media: <Poster />,
  },
  {
    key: "jacket",
    name: "No One Sees It",
    desc: "Hides inside your jacket.",
    href: "/products/fly-thread?view=jacket",
    media: (
      <Image
        className="cover jacket"
        src="/itr-jacket.webp"
        alt="Fly Thread Mini clipped inside a jacket, its invisible thread running down the lining"
        width={1072}
        height={1008}
        unoptimized
      />
    ),
  },
  {
    key: "fly-ring",
    name: "Fly Ring",
    desc: "Move it with your mind.",
    price: RING.price,
    href: "/products/fly-ring",
    media: (
      <Image
        className="cover"
        src="/product/fly-ring-coin.webp"
        alt="Fly Ring, a magnetic PK ring, making a coin float off the finger"
        width={1024}
        height={1024}
        unoptimized
      />
    ),
  },
  {
    key: "fly-ring-wear",
    name: "Looks Like Any Ring",
    desc: "Nobody knows it's magnetic.",
    href: "/products/fly-ring",
    media: (
      <Image
        className="cover"
        src="/product/fly-ring-hands.webp"
        alt="Fly Ring worn on the hand, a plain silver and black band"
        width={1024}
        height={1024}
        unoptimized
      />
    ),
  },
];

export default function Collection() {
  const rail = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const [scrollable, setScrollable] = useState(true);
  const [thumb, setThumb] = useState({ left: 0, width: 100 });

  useEffect(() => {
    const el = rail.current;
    if (!el) return;
    const update = () => {
      const slide = el.querySelector<HTMLElement>(".slide");
      if (!slide) return;
      const step = slide.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
      setScrollable(el.scrollWidth > el.clientWidth + 2);
      const max = el.scrollWidth - el.clientWidth;
      const width = (el.clientWidth / el.scrollWidth) * 100;
      setThumb({ width, left: max > 0 ? (el.scrollLeft / max) * (100 - width) : 0 });
      const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2;
      setIndex(atEnd ? SLIDES.length - 1 : Math.round(el.scrollLeft / step));
    };
    update();
    el.addEventListener("scroll", update, { passive: true });
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => {
      el.removeEventListener("scroll", update);
      ro.disconnect();
    };
  }, []);

  const go = (dir: 1 | -1) => {
    const el = rail.current;
    const slide = el?.querySelector<HTMLElement>(".slide");
    if (!el || !slide) return;
    const step = slide.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <section className="collection" id="now-showing">
      <div className="collection-head">
        <div className="collection-bar">
          <h2 className="display collection-title">Telekinesis Signatures</h2>
        </div>
      </div>
      <div className="collection-body">
        <div className="rail" ref={rail}>
          {SLIDES.map((s) => (
            <Link key={s.key} href={s.href} className="slide">
              <div className="slide-media">
                {s.media}
              </div>
              <div className="slide-copy">
                <h3 className="slide-name" translate="no">{s.name}</h3>
                <span className="slide-shop">Shop now <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden><path d="M9 5l7 7-7 7" /></svg></span>
              </div>
            </Link>
          ))}
        </div>
        <div className="rail-progress" aria-hidden hidden={!scrollable}>
          <span className="rail-thumb" style={{ left: `${thumb.left}%`, width: `${thumb.width}%` }} />
        </div>
        <div className="collection-foot">
            <div className="pager" aria-label="Carousel controls" hidden={!scrollable}>
              <button aria-label="Previous" disabled={index === 0} onClick={() => go(-1)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M15 4l-8 8 8 8" /></svg>
              </button>
              <button aria-label="Next" disabled={index === SLIDES.length - 1} onClick={() => go(1)}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.4"><path d="M9 4l8 8-8 8" /></svg>
              </button>
            </div>
        </div>
      </div>
    </section>
  );
}
