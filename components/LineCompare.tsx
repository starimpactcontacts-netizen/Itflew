import Link from "next/link";
import Price from "./Price";

// Mini vs Pro vs Max, shown on the Max page
const SIDES = [
  { slug: "fly-thread", name: "Mini", img: "/product/mvp-mini.webp", alt: "Fly Thread Mini reel with its clip" },
  { slug: "fly-thread-pro", name: "Pro", img: "/product/mvp-pro.webp", alt: "Fly Thread Pro motorised rig" },
  { slug: "fly-thread-max", name: "Max", img: "/product/mvp-max.webp", alt: "Fly Thread Max motorised reel with its red speed dial" },
] as const;

const ROWS: [string, string, string, string][] = [
  ["What it makes fly", "Light things: rings, cards, bills, paper", "A light, empty soda can", "Everything Mini and Pro do, plus heavier things: a paperback book, a ceramic mug, paper flying across the room"],
  ["Power", "None. Your hands do the work", "Motor", "Motor"],
  ["How you trigger it", "Raise your hands", "Hold the button on the rig", "Wireless remote in your pocket"],
  ["Speed control", "As fast as you move", "—", "Stepless speed dial"],
  ["Safety lock", "—", "—", "One-click lock against accidental presses"],
  ["Where it hides", "Clipped inside a collar or jacket", "Between your fingers", "Strapped to your forearm, under the sleeve"],
  ["Charging", "No battery", "—", "USB-C rechargeable"],
  ["Sound", "Silent", "—", "Almost silent"],
];

export default function LineCompare() {
  return (
    <section className="mvp mvp-3" id="compare">
      <div className="mx-review-head">
        <p className="mx-review-eyebrow">Mini, Pro or Max?</p>
        <h2 className="mx-review-title">The whole line, side by side</h2>
      </div>
      <div className="mvp-box">
        <div className="mvp-top">
          {SIDES.map((s) => (
            <div key={s.slug} className={`mvp-col${s.slug === "fly-thread-max" ? " is-here" : ""}`}>
              <div className="mvp-img"><img src={s.img} alt={s.alt} loading="lazy" /></div>
              <p className="mvp-name">{s.name}</p>
              <p className="mvp-price" translate="no"><Price slug={s.slug} /></p>
              {s.slug === "fly-thread-max" ? <span className="mvp-here">This one</span> : <Link className="mvp-go" href={`/products/${s.slug}`}>View</Link>}
            </div>
          ))}
        </div>
        {ROWS.map(([label, ...cells]) => (
          <div key={label} className="mvp-row">
            <p className="mvp-label">{label}</p>
            {cells.map((c, i) => <p key={i} className={i === 2 ? "is-here" : ""}>{c}</p>)}
          </div>
        ))}
      </div>
    </section>
  );
}
