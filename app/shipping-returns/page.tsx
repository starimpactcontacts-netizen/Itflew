import type { Metadata } from "next";
import Link from "next/link";
import { ExpressPrice, ShipPrice } from "@/components/Price";
import LegalPage from "@/components/LegalPage";
import { ORDERS_EMAIL } from "@/lib/contact";

export const metadata: Metadata = { title: "Shipping & Returns", description: "It Flew! shipping and returns: flat-rate tracked standard shipping, ships within 1–3 business days, delivery in 7–15 business days, 14-day returns.", alternates: { canonical: "/shipping-returns" } };

export default function Shipping() {
  return (
    <LegalPage title="Shipping & Returns" updated="December 10, 2026">
      <h2>Shipping</h2>
      <p><strong>Standard Shipping: <ShipPrice />, 7–15 business days.</strong> One flat rate per order, however many reels you buy.</p>
      <p><strong>Express Shipping: <ExpressPrice />, 3–5 business days.</strong> Choose it at checkout. One flat rate per order, with tracking.</p>
      <p>Ordering with an It Flew! partner&apos;s code? Standard shipping is free, and express costs less.</p>
      <p>Holiday season: carriers are busier than usual, so please allow a little extra time. Orders ship within 1–3 business days. Delivery usually takes 7–15 business days, depending on your location. You get a tracking link by email as soon as your order ships. You&apos;ll get a confirmation email with your order number as soon as you pay.</p>
      <p>Once your order ships you can follow it on our <Link href="/track">Track your order</Link> page with your email and order number.</p>
      <h2>Returns</h2>
      <p>Changed your mind? You can return unused reels in their original packaging within 14 days of delivery for a full refund of the item price. Email <a href={`mailto:${ORDERS_EMAIL}`}>{ORDERS_EMAIL}</a> with your order number to start a return and we&apos;ll send instructions.</p>
      <p>Refunds go back to your original payment method within 5–10 business days of us receiving the return.</p>
      <p>Return address: It Flew!, Häradsvägen 235, 141 74 Segeltorp, Sweden. Please email us before sending so we can match the return to your order.</p>
      <h2>Damaged or missing items</h2>
      <p>If your reel arrives damaged or something is missing, email us within 14 days with a photo and your order number and we&apos;ll replace it free of charge.</p>
    </LegalPage>
  );
}
