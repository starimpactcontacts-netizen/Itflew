"use client";

import { useActionState, useState } from "react";
import { joinWaitlist, type WaitlistState } from "@/app/actions/waitlist";

// Thin black bar above the header while everything is sold out.
// Tapping "Get notified" turns it into an inline email field; emails go to the waitlist table.
export default function RestockBar() {
  const [open, setOpen] = useState(false);
  const [state, action, pending] = useActionState<WaitlistState, FormData>(joinWaitlist, null);

  return (
    <div className="rb" role="region" aria-label="Restock notice">
      {state?.ok ? (
        <p className="rb-text" role="status">You&rsquo;re on the list. We&rsquo;ll email you when we&rsquo;re back.</p>
      ) : open ? (
        <form action={action} className="rb-form">
          <label htmlFor="rb-email" className="sr-only">Email address</label>
          <input id="rb-email" name="email" type="email" required placeholder="Your email" autoComplete="email" autoFocus />
          <button type="submit" disabled={pending}>{pending ? "…" : "Notify me"}</button>
          {state && !state.ok && <span className="rb-err" role="alert">{state.message}</span>}
        </form>
      ) : (
        <p className="rb-text">
          Restocking soon. <button type="button" className="rb-link" onClick={() => setOpen(true)}>Sign up to get notified</button>
        </p>
      )}
    </div>
  );
}
