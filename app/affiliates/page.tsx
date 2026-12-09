import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import AffiliateForm from "@/components/AffiliateForm";

export const metadata: Metadata = {
  title: "Affiliate Program",
  description: "Join the It Flew! affiliate program: earn 20% of every sale you send us. Free to join, no follower minimum, and your link gives your audience free shipping.",
  alternates: { canonical: "/affiliates" },
};

export default function Affiliates() {
  return (
    <LegalPage title="Affiliate program">
      <p className="af-lead">Earn 20% of every sale you send us. It's free to join, there's no follower minimum, and your link gives everyone who uses it free shipping.</p>
      <dl className="lg-list">
        <div><dt>You earn</dt><dd>20% of every order placed through your link</dd></div>
        <div><dt>They get</dt><dd>Free shipping on their order</dd></div>
        <div><dt>Link lasts</dt><dd>30 days after someone taps it</dd></div>
        <div><dt>Paid</dt><dd>Monthly, by PayPal</dd></div>
        <div><dt>Cost to join</dt><dd>Free</dd></div>
      </dl>

      <h2>Who it's for</h2>
      <p>Anyone can join, but it works best for two kinds of people:</p>
      <ul>
        <li><strong>Creators</strong> who post magic, pranks, reactions or “how is this possible” videos. Film the trick, put your link in your bio.</li>
        <li><strong>People who like to comment and help.</strong> If you're the one in the comments explaining how things work, you can earn from it. Levitation videos are full of people asking how it's done, and you'll have the answer.</li>
      </ul>

      <h2>How it works</h2>
      <ol>
        <li>Join below. You get your link straight away, plus a private dashboard.</li>
        <li>Share it with people who want to learn the trick. Your dashboard has a step-by-step method and copy-ready messages.</li>
        <li>Earn 20% on every order, paid monthly.</li>
      </ol>

      <h2 id="join">Join</h2>
      <AffiliateForm />

      <h2 id="terms">Affiliate terms</h2>
      <ul className="af-terms">
        <li>Commission is 20% of what the customer pays, after any discount. Shipping is free on referred orders, so it isn't included.</li>
        <li>An order counts if it's placed within 30 days of the customer tapping your link. If they tap someone else's link later, the newest link gets the sale.</li>
        <li>Commissions become ready to pay 14 days after the order and are paid monthly by PayPal. Refunded or returned orders don't earn commission: if one is refunded after you've been paid, that amount comes off your next payout.</li>
        <li>Orders you place through your own link don't earn commission.</li>
        <li>You must say you earn from your link whenever you share it (for example “affiliate link” or #ad).</li>
        <li>Be honest that it's a trick. No spam, fake accounts, fake reviews, pretending to be It Flew!, or ads bidding on the It Flew! name.</li>
        <li>We can pause an affiliate who breaks these terms and hold commissions from orders gained that way. We may change or end the program with notice by email.</li>
      </ul>
    </LegalPage>
  );
}
