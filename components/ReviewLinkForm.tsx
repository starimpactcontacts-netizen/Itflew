"use client";

import { useState } from "react";
import { emailReviewLink } from "@/app/review/actions";

// Order number + email -> we email the buyer their personal review link.
export default function ReviewLinkForm({ onDone }: { onDone?: () => void }) {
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
      <div className="rlf rlf-sent">
        <h2 className="rlf-h">Check your inbox</h2>
        <p className="rlf-p">If that matches an order, your review link is on its way to {email.trim()}. It can take a minute, so check spam too.</p>
        {onDone && <button type="button" className="rlf-btn" onClick={onDone}>Done</button>}
      </div>
    );
  }

  return (
    <form className="rlf" onSubmit={submit}>
      <h2 className="rlf-h">Write a review</h2>
      <p className="rlf-p">Enter your order number and the email you ordered with. We&rsquo;ll send your review link.</p>
      <label>
        <span>Order number</span>
        <input value={order} onChange={(e) => setOrder(e.target.value)} placeholder="IF123456" autoCapitalize="characters" autoComplete="off" required />
      </label>
      <label>
        <span>Email</span>
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" autoComplete="email" required />
      </label>
      {err && <p className="rlf-err">{err}</p>}
      <button type="submit" className="rlf-btn" disabled={busy}>{busy ? "Sending…" : "Send my review link"}</button>
      <p className="rlf-help">Your order number is in your confirmation email. Bought in person? Email support@itflew.com.</p>
    </form>
  );
}
