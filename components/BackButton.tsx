"use client";

import { useRouter } from "next/navigation";

// Goes back to wherever the visitor came from on this site; otherwise to the shop.
export default function BackButton({ fallback = "/", label = "Back" }: { fallback?: string; label?: string }) {
  const router = useRouter();
  const go = () => {
    let internal = false;
    try { internal = !!document.referrer && new URL(document.referrer).origin === location.origin; } catch {}
    if (internal && history.length > 1) router.back();
    else router.push(fallback);
  };
  return (
    <button type="button" className="back-btn" onClick={go}>
      <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden><path d="M15 5l-7 7 7 7" fill="none" stroke="currentColor" strokeWidth="1.6" /></svg>
      <span>{label}</span>
    </button>
  );
}
