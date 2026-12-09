import type { Metadata } from "next";
import LegalPage from "@/components/LegalPage";
import PartnerForm from "@/components/PartnerForm";

export const metadata: Metadata = {
  title: "Partner Program",
  description: "Become an It Flew! brand partner: earn 20% of every sale made with your code. Free to join, no follower minimum, and your code gives everyone who uses it free shipping.",
  alternates: { canonical: "/partners" },
};

export default function Partners() {
  return (
    <LegalPage title="Partner program">
      <p className="af-lead">Become an It Flew! brand partner and earn 20% of every sale made with your code. It's free to join, there's no follower minimum, and your code gives everyone who uses it free shipping.</p>
      <dl className="lg-list">
        <div><dt>You earn</dt><dd>20% of every order placed with your code</dd></div>
        <div><dt>They get</dt><dd>Free shipping when they enter your code at checkout</dd></div>
        <div><dt>Your code</dt><dd>Pick your own, or tap Random until you like one</dd></div>
        <div><dt>Paid</dt><dd>Monthly, by PayPal</dd></div>
        <div><dt>Cost to join</dt><dd>Free</dd></div>
      </dl>

      <h2>Who it's for</h2>
      <p>Anyone can join, but it works best for two kinds of people:</p>
      <ul>
        <li><strong>Creators</strong> who post magic, pranks, reactions or “how is this possible” videos. Film the trick and put your code in your bio.</li>
        <li><strong>People who like to comment and help.</strong> If you're the one in the comments explaining how things work, you can earn from it. Levitation videos are full of people asking how it's done, and you'll have the answer.</li>
      </ul>

      <h2>How it works</h2>
      <ol>
        <li>Join below and pick your code. It works straight away, and you get a private dashboard.</li>
        <li>Share your code with people who want to learn the trick. Your dashboard has a step-by-step method and copy-ready messages.</li>
        <li>They enter it at checkout for free shipping, and you earn 20% of the order, paid monthly.</li>
      </ol>

      <h2 id="join">Join</h2>
      <PartnerForm />

      <h2 id="terms">Partner terms</h2>
      <ul className="af-terms">
        <li>Commission is 20% of what the customer pays, after any discount. Shipping is free on orders with your code, so it isn't included.</li>
        <li>An order counts when the customer enters your code at checkout.</li>
        <li>Commissions become ready to pay 14 days after the order and are paid monthly by PayPal. Refunded or returned orders don't earn commission: if one is refunded after you've been paid, that amount comes off your next payout.</li>
        <li>Orders you place with your own code don't earn commission.</li>
        <li>You can change your code once every 10 days. The old code stops working when you change it; your sales and earnings stay with you.</li>
        <li>You must say you're a paid partner whenever you share your code (for example “I'm an It Flew! partner” or #ad).</li>
        <li>Be honest that it's a trick. No spam, fake accounts, fake reviews, pretending to be It Flew!, or ads bidding on the It Flew! name.</li>
        <li>We can pause a partner who breaks these terms and hold commissions from orders gained that way. We may change or end the program with notice by email.</li>
      </ul>
    </LegalPage>
  );
}
