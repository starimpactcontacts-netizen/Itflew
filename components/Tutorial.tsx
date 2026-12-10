"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { StepImage, STEP_COUNT } from "./StepCard";

const SHOW = Array.from({ length: STEP_COUNT }, (_, i) => i);

const CAPTIONS = [
  "The look on their face when it flies.",
  "A tiny reel hides at your collar and feeds out a thread no one can see.",
  "Clip the reel inside your shirt, where no one will see it.",
  "Pinch the bead and draw the invisible thread out to arm's length.",
  "Clip the thread's attacher onto a card as you set it down. Bills and rings work too.",
  "Step back with open hands, keeping the thread gently taut.",
  "Raise your hands slowly and the card flies to you. Let go and the reel winds the thread away.",
];

// Looping 3-up carousel: one card in front, one peeking left, one right — always.
export default function Tutorial() {
  const [active, setActive] = useState(0);
  const start = useRef<number | null>(null);
  const deck = useRef<HTMLDivElement>(null);
  const [noteH, setNoteH] = useState(0);
  // the sticker note hangs below the front poster; leave exactly enough room for it so it never covers the arrows
  useLayoutEffect(() => {
    const measure = () => {
      const d = deck.current;
      const c = d?.querySelector<HTMLElement>(".tut-card.front");
      const n = c?.querySelector<HTMLElement>(".tut-note");
      // layout sizes (ignore the slide animation): how far the card or its note hangs below the deck
      if (!d || !c) return setNoteH(0);
      const bottom = Math.max(c.offsetTop + c.offsetHeight, n ? c.offsetTop + n.offsetTop + n.offsetHeight : 0);
      setNoteH(bottom - d.clientHeight);
    };
    measure();
    const imgs = Array.from(deck.current?.querySelectorAll("img") ?? []);
    imgs.forEach((im) => im.addEventListener("load", measure));
    window.addEventListener("resize", measure);
    return () => { window.removeEventListener("resize", measure); imgs.forEach((im) => im.removeEventListener("load", measure)); };
  }, [active]);
  const go = (d: number) => setActive((a) => (a + d + STEP_COUNT) % STEP_COUNT);

  const pos = (i: number) => {
    let o = (i - active + STEP_COUNT) % STEP_COUNT;
    if (o > STEP_COUNT / 2) o -= STEP_COUNT;
    return o; // -1 left, 0 front, 1 right, else hidden
  };

  return (
    <section id="how" className="tutorial">
      <div className="tut-intro">
        <h2>Fly Thread Mini</h2>
        <p>Clip the reel inside your sleeve, draw out the thread and hook it to a card, a bill or a ring. Lift your hand and it rises, then it winds back into the reel with nothing left to find. Want to make a can fly? That&apos;s Fly Thread Pro.</p>
        <div className="tut-intro-links">
          <Link href="/products/fly-thread">Shop Fly Thread Mini</Link>
          <Link href="/products/fly-thread-pro">Shop Fly Thread Pro</Link>
        </div>
      </div>
      <div
        className="tut-stage"
        onTouchStart={(e) => (start.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (start.current == null) return;
          const dx = e.changedTouches[0].clientX - start.current;
          if (Math.abs(dx) > 35) go(dx < 0 ? 1 : -1);
          start.current = null;
        }}
      >
        <div className="tut-deck" ref={deck} aria-roledescription="carousel" style={{ marginBottom: Math.max(0, noteH + 14) }}>
          {Array.from({ length: STEP_COUNT }, (_, i) => {
            const o = pos(i);
            const cls = o === 0 ? "front" : o === -1 ? "left" : o === 1 ? "right" : "hidden";
            return (
              <button
                key={i}
                className={`tut-card ${cls}`}
                onClick={() => o !== 0 && go(o)}
                aria-label={o === 0 ? `Step card ${i + 1} of ${STEP_COUNT}` : o < 0 ? "Previous step" : "Next step"}
                aria-hidden={cls === "hidden"}
                tabIndex={cls === "hidden" ? -1 : 0}
              >
                <StepImage i={SHOW[i]} />
                {SHOW[i] > 0 && (
                  <span className="tut-note" aria-hidden={o !== 0}>
                    <span className="tut-st">
                      <b>{SHOW[i] === 1 ? "The Setup" : `Step ${SHOW[i] - 1}`}</b>
                      {CAPTIONS[SHOW[i]]}
                    </span>
                    <i className="tut-peel" aria-hidden />
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <p className="sr-only" aria-live="polite">
          {SHOW[active] === 0 ? "It Flew!" : `${SHOW[active] === 1 ? "The Setup" : `Step ${SHOW[active] - 1}`}: ${CAPTIONS[SHOW[active]]}`}
        </p>
        <div className="tut-arrows">
          <button aria-label="Previous step" onClick={() => go(-1)}>
            <svg viewBox="0 0 48 32" width="44" height="30" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M44 16H6" /><path d="M17 4C15 10 11 14 5 16c6 2 10 6 12 12" />
            </svg>
          </button>
          <button aria-label="Next step" onClick={() => go(1)}>
            <svg viewBox="0 0 48 32" width="44" height="30" fill="none" stroke="currentColor" strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="M4 16h38" /><path d="M31 4c2 6 6 10 12 12-6 2-10 6-12 12" />
            </svg>
          </button>
        </div>
      </div>
    </section>
  );
}
