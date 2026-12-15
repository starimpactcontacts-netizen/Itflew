"use client";

import { useCallback, useEffect, useState } from "react";

// Saved items live in this browser (localStorage), so they're still there when the visitor comes back.
// Keys match the ones the product pages already used, so earlier saves carry over.
export const WISH_KEYS: Record<string, string> = {
  "fly-thread-max": "itflew-wish-max",
  "fly-thread-pro-2026": "itflew-wish-pro26",
  "fly-thread-pro": "itflew-wish-pro",
  "fly-thread": "itflew-wish-itr",
  "fly-ring": "itflew-wish-ring",
};
const EVENT = "itflew-wish";

export function isSaved(slug: string) {
  try { return localStorage.getItem(WISH_KEYS[slug]) === "1"; } catch { return false; }
}

export function setSaved(slug: string, on: boolean) {
  try { localStorage.setItem(WISH_KEYS[slug], on ? "1" : "0"); } catch {}
  window.dispatchEvent(new Event(EVENT));
}

// Live list of saved slugs, updated when any heart on the page (or another tab) changes.
export function useWishlist() {
  const [saved, setList] = useState<string[] | null>(null);
  const read = useCallback(() => setList(Object.keys(WISH_KEYS).filter(isSaved)), []);
  useEffect(() => {
    read();
    window.addEventListener(EVENT, read);
    window.addEventListener("storage", read);
    return () => { window.removeEventListener(EVENT, read); window.removeEventListener("storage", read); };
  }, [read]);
  const toggle = useCallback((slug: string) => setSaved(slug, !isSaved(slug)), []);
  return { saved, toggle };
}
