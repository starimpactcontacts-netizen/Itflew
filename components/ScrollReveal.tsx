"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Fades + lifts sections in as they scroll into view. Things already on screen at load are left alone,
// so nothing flashes, and without JS everything is simply visible.
const TARGETS = [
  ".emblem-mark", ".emblem-line", ".emblem-link", ".emblem-tile",
  ".collection-head", ".collection .slide",
  ".fp", ".tut-head", ".tut-stage",
  ".ps-promise li", ".ps-tut > *", ".ps-sec > *", ".ring-steps li", ".rvw-list li", ".aml-h", ".aml-sub", ".aml-grid > li",
  ".lvf-grid > *", ".lvf-connect", ".lvf-bar",
  ".ab section", ".legal section", ".wl-card",
].join(",");

export default function ScrollReveal() {
  const path = usePathname();

  useEffect(() => {
    const html = document.documentElement;
    const reduce = html.dataset.motion === "reduce" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !("IntersectionObserver" in window)) return;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          // carousel slides off to the side come in together with the visible ones
          const group = el.classList.contains("slide") && el.parentElement ? Array.from(el.parentElement.querySelectorAll<HTMLElement>(":scope > .slide.reveal")) : [el];
          for (const g of group) {
            g.classList.add("reveal-in");
            io.unobserve(g);
            setTimeout(() => { g.classList.remove("reveal", "reveal-in"); g.style.removeProperty("--reveal-delay"); }, 1800);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    const scan = () => {
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>(TARGETS).forEach((el) => {
        if (el.dataset.revealed) return;
        el.dataset.revealed = "1";
        if (el.getBoundingClientRect().top < vh * 0.9) return; // already visible
        const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(TARGETS)) : [];
        const i = Math.max(0, sibs.indexOf(el));
        el.style.setProperty("--reveal-delay", `${(i % 4) * 90}ms`);
        el.classList.add("reveal");
        io.observe(el);
      });
    };

    const t = setTimeout(scan, 60);
    const mo = new MutationObserver(() => scan());
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { clearTimeout(t); mo.disconnect(); io.disconnect(); };
  }, [path]);

  return null;
}
