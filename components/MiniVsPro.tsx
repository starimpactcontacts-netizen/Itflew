import Link from "next/link";
import Price from "./Price";

// Side-by-side comparison shown on both the Mini and the Pro page
const SIDES = [
  { slug: "fly-thread", name: "Fly Thread Mini", img: "/product/mvp-mini.webp", alt: "Fly Thread Mini reel with its clip", note: "2 reels in the box" },
  { slug: "fly-thread-pro", name: "Fly Thread Pro", img: "/product/mvp-pro.webp", alt: "Fly Thread Pro motorised rig with its trigger button", note: "Complete rig" },
] as const;

const ROWS: [string, string, string][] = [
  ["What it makes fly", "Light things: rings, cards, bills, straws, paper", "A light, empty soda can"],
  ["The can trick", "No. The thread is too fine to pull a can", "Yes. It's what Pro is built for"],
  ["How it lifts", "You raise your hands and the object rises. Let go and the reel winds the thread back", "Press and hold the button and the motor pulls the can up into your hand"],
  ["Where it hides", "Clipped inside a collar, jacket or pocket", "Between your fingers, palm down"],
  ["Best for", "Your first levitation, up close", "The flying can from the viral videos"],
];

export default function MiniVsPro({ current }: { current: "fly-thread" | "fly-thread-pro" }) {
  return (
    <section className="mvp" id="mini-vs-pro">
      <div className="mx-review-head">
        <p className="mx-review-eyebrow">Mini or Pro?</p>
        <h2 className="mx-review-title">Compare the two</h2>
      </div>
      <div className="mvp-box">
        <div className="mvp-top">
          {SIDES.map((s) => (
            <div key={s.slug} className={`mvp-col${s.slug === current ? " is-here" : ""}`}>
              <div className="mvp-img"><img src={s.img} alt={s.alt} loading="lazy" /></div>
              <p className="mvp-name">{s.name}</p>
              <p className="mvp-price" translate="no"><Price slug={s.slug} /></p>
              <p className="mvp-note">{s.note}</p>
              {s.slug === current ? <span className="mvp-here">You&apos;re viewing this</span> : <Link className="mvp-go" href={`/products/${s.slug}`}>View {s.name.replace("Fly Thread ", "")}</Link>}
            </div>
          ))}
        </div>
        {ROWS.map(([label, mini, pro]) => (
          <div key={label} className="mvp-row">
            <p className="mvp-label">{label}</p>
            <p className={current === "fly-thread" ? "is-here" : ""}>{mini}</p>
            <p className={current === "fly-thread-pro" ? "is-here" : ""}>{pro}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
