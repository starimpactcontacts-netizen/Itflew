"use client";

import Link from "next/link";
import { useState } from "react";
import { emailReviewLink } from "./actions";

export default function ReviewLookup() {
  const [order, setOrder] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState("");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setErr("");
    setBusy(true);
    const r = await emailReviewLink(order, email).catch(() => ({ ok: false as const, error: "Something went wrong. Try again." }));
    setBusy(false);
    if (r.ok) setSent(true);
    else setErr(r.error);
  }

  if (sent) {
    return (
      <main className="rv rv-msg">
        <h1>Check your inbox</h1>
        <p>If that matches an order, your review link is on its way to {email.trim()}. It can take a minute, so check spam too.</p>
        <Link href="/" className="rv-btn">Back to It Flew!</Link>
      </main>
    );
  }

  return (
    <main className="rv rv-msg">
      <h1>Write a review</h1>
      <p>Reviews come from buyers. Enter your order number and the email you ordered with, and we&rsquo;ll send your review link.</p>
      <form className="rvl-form" onSubmit={submit}>
        <label>
          <span>Order number</span>
          <input value={order} onChange={(e) => setOrder(e.target.value)} placeholder="IF123456" autoCapitalize="characters" autoComplete="off" required />
        </label>
        <label>
          <span>Email</span>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
        </label>
        {err && <p className="rvl-err">{err}</p>}
        <button type="submit" className="rv-btn" disabled={busy}>{busy ? "Sending…" : "Send my review link"}</button>
      </form>
      <p className="rvl-help">Your order number is in your confirmation email. Bought in person? Email support@itflew.com.</p>
    </main>
  );
}
