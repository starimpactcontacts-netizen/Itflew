import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import JoinForm from "@/components/partner/JoinForm";
import { partnerSession } from "@/lib/partnerAuth";
import { PLATFORMS } from "@/lib/platformIcons";

export const metadata: Metadata = {
  title: "Partner Program",
  description: "Become an It Flew! partner: earn 20% of every sale made with your code. Free to join in seconds, and your code gives everyone who uses it free shipping.",
  alternates: { canonical: "/partners" },
};

const I = (d: string) => <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden><path d={d} /></svg>;
const ICON = {
  pct: I("M19 5L5 19M7.5 9a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM16.5 18a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"),
  truck: I("M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3zM17 19a1.5 1.5 0 100-3 1.5 1.5 0 000 3z"),
  tag: I("M3 12V4h8l10 10-8 8L3 12zM7.5 8.5h.01"),
  chart: I("M4 20V10M10 20V4M16 20v-7M22 20H2"),
  chat: I("M21 12a8 8 0 01-11.6 7.1L4 20l1-4.6A8 8 0 1121 12z"),
  wallet: I("M3 7h18v12H3zM3 7l2-3h12l2 3M16 13h2"),
  shield: I("M12 3l8 3v6c0 4.5-3.4 8-8 9-4.6-1-8-4.5-8-9V6l8-3zM9 12l2 2 4-4"),
  user: I("M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0"),
  book: I("M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zM4 19a2 2 0 012-2h13"),
  dice: I("M4 4h16v16H4zM8.5 8.5h.01M15.5 15.5h.01M12 12h.01M15.5 8.5h.01M8.5 15.5h.01"),
};

const INCLUDES: [keyof typeof ICON, string][] = [
  ["pct", "20% of every order"], ["truck", "Free shipping for your audience"], ["tag", "Your own link"], ["chart", "Live earnings dashboard"],
  ["chat", "Copy-ready messages"], ["wallet", "PayPal payouts"], ["shield", "Two-step login"], ["user", "No follower minimum"],
];

const MORE: [keyof typeof ICON, string, string][] = [
  ["chart", "Earnings", "Every order and commission, by month, the moment it happens."],
  ["book", "Toolkit", "The comment-section method that turns “how?!” into sales."],
  ["wallet", "Payouts", "Request a withdrawal and we send it to your PayPal."],
  ["dice", "Your code, your link", "Pick any free code, or tap Random, and it becomes your own link: itflew.com/yourcode. Change it every 10 days."],
  ["truck", "Free shipping", "Your code gives free standard shipping and money off express, so it's easy to say yes."],
  ["shield", "Account safety", "Password plus an authenticator app, so your earnings stay yours."],
];

const SPECS: [string, string][] = [
  ["20%", "Of every order made with your code"],
  ["Free", "Standard shipping for everyone who uses your code"],
  ["14 days", "Until earnings are ready to withdraw"],
  ["0", "Followers needed to join"],
];

const FAQ: [string, string][] = [
  ["What is the It Flew! Partner Program?", "A way to earn from sharing It Flew! tricks. You get your own code and your own link, like itflew.com/yourname. When someone uses either, they get free shipping and you earn 20% of their order."],
  ["Who can join?", "Anyone. It works best for creators who post magic, pranks or reaction videos, and for people who like to comment and help in comment sections. There's no follower minimum."],
  ["How much do I earn?", "20% of what the customer pays for the products, after any discount. Shipping isn't included, even when they pick express."],
  ["When do I get paid?", "Commissions are held for 14 days in case of returns, then they're ready to withdraw. Once you're over the minimum, tap Request payout and we send it to your PayPal, usually within 7 days."],
  ["Can I pick my own code?", "Yes. Choose any code that isn't taken, or tap Random until you like one. You can change it once every 10 days, and your sales stay with you."],
  ["How do I get sales?", "Your Toolkit has the full method: find levitation and telekinesis videos where people are asking how it's done, answer them, and share your code. It also has copy-ready messages."],
  ["Is my account safe?", "Your account is protected by your password, and you can add two-step login with an authenticator app in Settings."],
];

const TERMS = [
  "Commission is 20% of what the customer pays for the products, after any discount. Shipping isn't included. Your code makes standard shipping free and takes the standard fee off express.",
  "An order counts when the customer enters your code at checkout, or orders within 30 days of opening your link (the last partner link they opened counts). Orders you place yourself don't earn commission.",
  "Commissions are held for 14 days, then can be withdrawn by PayPal once you reach the minimum payout. Refunded or returned orders don't earn commission: if one is refunded after you've been paid, that amount comes off your next payout.",
  "You can change your code once every 10 days. Your link changes with it, and the old code and link stop working; your sales and earnings stay with you.",
  "You must say you're a paid partner whenever you share your code (for example “I'm an It Flew! partner” or #ad).",
  "Be honest that it's a trick. No spam, fake accounts, fake reviews, pretending to be It Flew!, or ads bidding on the It Flew! name.",
  "We can pause a partner who breaks these terms and hold commissions from orders gained that way. We may change or end the program with notice by email.",
];

export default async function Partners() {
  const s = await partnerSession().catch(() => null);
  const signedIn = !!s?.user && !s.needsMfa;
  return (
    <main className="pt pl">
      <section className="pl-hero">
        <h1 className="pt-t">Share the trick.<br />Earn 20%.</h1>
        <p>Get your own code and link. Everyone who uses it gets free shipping, and you earn 20% of every order.</p>
      </section>

      <div className="pl-card" id="join">
        {signedIn ? (
          <div className="pt-form">
            <h2 className="pt-t pl-card-t">You&apos;re signed in.</h2>
            <Link href="/partners/dashboard" className="pt-btn dark">Go to your dashboard</Link>
          </div>
        ) : (
          <>
            <h2 className="pt-t pl-card-t">Creators, join now.</h2>
            <p className="pl-card-s">Free. Takes a minute. No follower minimum.</p>
            <JoinForm />
          </>
        )}
      </div>

      <section className="pl-specs">
        <h2 className="pt-t">The numbers.</h2>
        <dl>
          {SPECS.map(([n, l]) => <div key={l}><dt>{n}</dt><dd>{l}</dd></div>)}
        </dl>
      </section>

      <section className="pl-band">
        <h2 className="pt-t">Every partner gets.</h2>
        <ul className="pl-inc">
          {INCLUDES.map(([i, t]) => <li key={t}><span className="pl-ic">{ICON[i]}</span>{t}</li>)}
        </ul>
      </section>

      <section className="pl-split">
        <h2 className="pt-t">One trick.<br />Thousands of “how?!”</h2>
        <p>Levitation videos fill up with people asking how it&apos;s done. With Fly Thread Pro, you have the answer, and your code gets them free shipping.</p>
        <div className="pl-btns">
          <Link href="#join" className="pt-pill">Join now</Link>
          <Link href="/products/fly-thread-pro" className="pt-pill line">See Fly Thread Pro</Link>
        </div>
        <div className="pl-shot">
          <Image src="/videos/tutorial-poster.webp" alt="A can floating up into a hand" width={1080} height={1080} sizes="(min-width: 900px) 520px, 88vw" />
        </div>
      </section>

      <section className="pl-plat">
        <h2 className="pt-t">Share it anywhere.</h2>
        <p>Your code works wherever people ask “how?!”</p>
        <ul>
          {PLATFORMS.map(([n, d]) => (
            <li key={n} title={n}><svg viewBox="0 0 24 24" width="28" height="28" fill="currentColor" role="img" aria-label={n}><path d={d} /></svg></li>
          ))}
        </ul>
        <p className="pl-plus">+ group chats, forums and more</p>
      </section>

      <section className="pl-more">
        <h2 className="pt-t">More than a code.</h2>
        <div className="pl-grid">
          {MORE.map(([i, t, b]) => <div key={t}><span className="pl-ic">{ICON[i]}</span><strong>{t}</strong><p>{b}</p></div>)}
        </div>
        <Link href="#join" className="pt-pill pl-cta">Get started</Link>
      </section>

      <section className="pl-faq">
        <h2 className="pt-t">Questions? Answers.</h2>
        {FAQ.map(([q, a]) => (
          <details key={q}><summary>{q}<i aria-hidden /></summary><p>{a}</p></details>
        ))}
        <h2 className="pt-t" id="terms">Partner terms.</h2>
        <ul className="pl-terms">{TERMS.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <section className="pt-final">
        <h2 className="pt-t">Start earning today.</h2>
        <p>Your code is one minute away.</p>
        <Link href="#join" className="pt-pill">Get started</Link>
      </section>
    </main>
  );
}
