import Link from "next/link";
import Stars from "./Stars";
import { CATALOG } from "@/lib/products";
import Price from "./Price";
import { getSummaries } from "@/lib/reviews";

const CARDS: Record<string, { img: string; w: number; h: number; tag: string }> = {
  "fly-thread-max": { img: "/product/fly-thread-max.webp", w: 1024, h: 1024, tag: "The top of the line." },
  "fly-thread-pro-2026": { img: "/product/fly-thread-pro-2026.webp", w: 1024, h: 1024, tag: "The new Pro." },
  "fly-thread-pro": { img: "/product/fly-thread-pro-1.webp", w: 843, h: 1264, tag: "Make the can fly." },
  "fly-thread": { img: "/product/reel-jacket-v2.webp", w: 1792, h: 2390, tag: "Make anything fly." },
  "fly-ring": { img: "/product/fly-ring-1.webp", w: 896, h: 1200, tag: "Move it with your mind." },
};

// "You May Also Like": the other products, under each product page.
export default async function AlsoLike({ current }: { current: string }) {
  const ratings = await getSummaries();
  const others = Object.keys(CARDS).filter((s) => s !== current && CATALOG[s]);
  return (
    <section className="aml" aria-labelledby="aml-h">
      <h2 id="aml-h" className="aml-h">You May Also Like</h2>
      <p className="aml-sub">More ways to make things fly, from the same hidden toolkit.</p>
      <ul className="aml-grid">
        {others.map((slug) => {
          const p = CATALOG[slug];
          const c = CARDS[slug];
          const r = ratings[slug];
          return (
            <li key={slug}>
              <Link href={`/products/${slug}`} className="aml-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.img} alt={p.name} width={c.w} height={c.h} loading="lazy" />
                <span className="aml-name" translate="no">{p.name}</span>
                {r?.count ? <span className="aml-rating"><Stars value={r.avg} size={13} /> ({r.count})</span> : null}
                <span className="aml-tag">{c.tag}</span>
                <span className="aml-price"><Price slug={p.slug} />{p.soldOut && <small>{p.comingSoon ? "Coming soon" : "Out of stock"}</small>}</span>
                <span className="aml-cta">Discover<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M4 12h16M14 6l6 6-6 6" /></svg></span>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
