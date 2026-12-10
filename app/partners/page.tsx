import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Partner Program",
  description: "Become an It Flew! brand partner: earn 20% of every sale made with your code. Free to join in seconds, and your code gives everyone who uses it free shipping.",
  alternates: { canonical: "/partners" },
};

const TERMS = [
  "Commission is 20% of what the customer pays, after any discount. Shipping is free on orders with your code, so it isn't included.",
  "An order counts when the customer enters your code at checkout. Orders you place with your own code don't earn commission.",
  "Commissions become ready to pay 14 days after the order and are paid monthly by PayPal. Refunded or returned orders don't earn commission: if one is refunded after you've been paid, that amount comes off your next payout.",
  "You can change your code once every 10 days. The old code stops working when you change it; your sales and earnings stay with you.",
  "You must say you're a paid partner whenever you share your code (for example “I'm an It Flew! partner” or #ad).",
  "Be honest that it's a trick. No spam, fake accounts, fake reviews, pretending to be It Flew!, or ads bidding on the It Flew! name.",
  "We can pause a partner who breaks these terms and hold commissions from orders gained that way. We may change or end the program with notice by email.",
];

export default function Partners() {
  return (
    <main className="pt">
      <section className="pt-hero">
        <p className="pt-kicker">It Flew! Partner Program</p>
        <h1 className="pt-t">Become a partner</h1>
        <p className="pt-sub">Earn 20% of every sale made with your code. Your code gives everyone who uses it free shipping.</p>
        <div className="pt-ctas">
          <Link href="/partners/join" className="pt-btn light">Join in seconds</Link>
          <Link href="/partners/login" className="pt-btn ghost">Partner log in</Link>
        </div>
      </section>

      <section className="pt-figs" aria-label="At a glance">
        <div className="pt-fig"><b className="pt-t">20%</b><span>of every order</span></div>
        <div className="pt-fig"><b className="pt-t">Free</b><span>shipping with your code</span></div>
        <div className="pt-fig"><b className="pt-t">Monthly</b><span>payouts by PayPal</span></div>
      </section>

      <section className="pt-sec">
        <h2 className="pt-t">Who it&apos;s for</h2>
        <div className="pt-who">
          <div>
            <h3 className="pt-t">Creators</h3>
            <p>You post magic, pranks, reactions or “how is this possible” videos. Film the trick and put your code in your bio.</p>
          </div>
          <div>
            <h3 className="pt-t">Commenters &amp; helpers</h3>
            <p>You&apos;re the one in the comments explaining how things work. Levitation videos are full of people asking how it&apos;s done, and you&apos;ll have the answer.</p>
          </div>
        </div>
        <p className="pt-note">No follower minimum. Free to join.</p>
      </section>

      <section className="pt-sec">
        <h2 className="pt-t">How it works</h2>
        <ol className="pt-steps">
          <li><div><strong>Join and pick your code.</strong><p>Name, email, password, done. Choose your code or tap Random.</p></div></li>
          <li><div><strong>Share it.</strong><p>Your dashboard has a step-by-step method and copy-ready messages.</p></div></li>
          <li><div><strong>Get paid.</strong><p>They enter your code at checkout for free shipping. You earn 20% of the order, paid monthly by PayPal.</p></div></li>
        </ol>
      </section>

      <section className="pt-sec" id="terms">
        <h2 className="pt-t">Partner terms</h2>
        <ul className="pt-terms">{TERMS.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <section className="pt-final">
        <h2 className="pt-t">Start earning today</h2>
        <Link href="/partners/join" className="pt-btn dark">Become a partner</Link>
      </section>
    </main>
  );
}
