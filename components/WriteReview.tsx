"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import ReviewLinkForm from "./ReviewLinkForm";

export default function WriteReview() {
  const [open, setOpen] = useState(false);
  const [shown, setShown] = useState(false); // drives the enter/exit animation
  const [key, setKey] = useState(0);

  const show = () => { setKey((k) => k + 1); setOpen(true); requestAnimationFrame(() => requestAnimationFrame(() => setShown(true))); };
  const hide = () => { setShown(false); setTimeout(() => setOpen(false), 320); };

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && hide();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => { document.body.style.overflow = prev; window.removeEventListener("keydown", onKey); };
  }, [open]);

  return (
    <>
      <button type="button" className="rvw-write" onClick={show}>Write a review</button>
      {open && createPortal(
        <div className={`wr-wrap${shown ? " is-in" : ""}`} role="dialog" aria-modal="true" aria-label="Write a review">
          <div className="wr-scrim" onClick={hide} />
          <div className="wr-card">
            <span className="wr-grab" aria-hidden />
            <button type="button" className="wr-x" onClick={hide} aria-label="Close">
              <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" strokeWidth="1.6" /></svg>
            </button>
            <ReviewLinkForm key={key} onDone={hide} />
          </div>
        </div>,
        document.body
      )}
    </>
  );
}
