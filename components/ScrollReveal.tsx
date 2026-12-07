"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Fades + lifts sections in as they scroll into view. Things already on screen are never hidden,
// and anything hidden is guaranteed to come back: on page change, on a timeout, and if the observer misses it.
const TARGETS = [
  ".emblem-mark", ".emblem-line", ".emblem-link", ".emblem-tile",
  ".collection-head", ".collection .slide",
  ".fp", ".tut-head", ".tut-stage",
  ".ps-promise li", ".ps-tut > *", ".ps-sec > *", ".ring-steps li", ".rvw-list li", ".aml-h", ".aml-sub", ".aml-grid > li",
  ".lvf-grid > *", ".lvf-connect", ".lvf-bar",
  ".as-intro > *", ".as-media", ".as-body p", ".av-list li", ".av-stats > div", ".bi > *",
].join(",");

let io: IntersectionObserver | null = null;

function show(el: HTMLElement) {
  if (!el.classList.contains("reveal")) return;
  el.classList.add("reveal-in");
  io?.unobserve(el);
  setTimeout(() => { el.classList.remove("reveal", "reveal-in"); el.style.removeProperty("--reveal-delay"); }, 1500);
}

// Reveal anything hidden that is on (or above) the screen right now.
function sweep() {
  const vh = window.innerHeight;
  document.querySelectorAll<HTMLElement>(".reveal:not(.reveal-in)").forEach((el) => {
    if (el.getBoundingClientRect().top < vh) show(el);
  });
}

export default function ScrollReveal() {
  const path = usePathname();

  useEffect(() => {
    const reduce = document.documentElement.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;

    // fresh page: drop any leftover state from the previous page
    document.querySelectorAll<HTMLElement>(".reveal").forEach((el) => el.classList.remove("reveal", "reveal-in"));
    document.querySelectorAll<HTMLElement>("[data-rv]").forEach((el) => delete el.dataset.rv);

    io?.disconnect();
    io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          // carousel slides off to the side come in together with the visible ones
          const group = el.classList.contains("slide") && el.parentElement ? Array.from(el.parentElement.querySelectorAll<HTMLElement>(":scope > .slide.reveal")) : [el];
          group.forEach(show);
        }
      },
      { rootMargin: "0px 0px -6% 0px", threshold: 0.01 }
    );

    let armed = false;
    const scan = () => {
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (el.dataset.rv) return;
        el.dataset.rv = "1";
        if (!armed || el.getBoundingClientRect().top < vh * 0.9) return; // on screen at load: leave alone
        const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(TARGETS)) : [];
        el.style.setProperty("--reveal-delay", `${(Math.max(0, sibs.indexOf(el)) % 4) * 90}ms`);
        el.classList.add("reveal");
        io!.observe(el);
      });
    };

    // wait for the new page to paint and scroll to its spot, then arm
    const t = setTimeout(() => { armed = true; scan(); sweep(); }, 120);
    let raf = 0;
    const onScroll = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(sweep); };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    const mo = new MutationObserver(() => { if (armed) scan(); });
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      clearTimeout(t);
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      mo.disconnect();
      io?.disconnect();
      document.querySelectorAll<HTMLElement>(".reveal").forEach((el) => el.classList.remove("reveal", "reveal-in"));
    };
  }, [path]);

  return null;
}
