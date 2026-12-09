"use client";

import { useEffect, useState } from "react";
import { CUR_COOKIE, asCur, type Cur } from "./currency";

// The visitor's currency: set from their country on first visit (proxy.ts), changeable in the country chooser.
export function readCurrency(): Cur {
  if (typeof document === "undefined") return "USD";
  const m = document.cookie.match(new RegExp(`(?:^|; )${CUR_COOKIE}=([A-Z]{3})`));
  return asCur(m?.[1]);
}

export function setCurrency(cur: Cur) {
  document.cookie = `${CUR_COOKIE}=${cur}; path=/; max-age=31536000; samesite=lax`;
  window.dispatchEvent(new Event("itflew:cur"));
}

export function useCurrency(): Cur {
  const [cur, setCur] = useState<Cur>("USD");
  useEffect(() => {
    const r = () => setCur(readCurrency());
    r();
    window.addEventListener("itflew:cur", r);
    return () => window.removeEventListener("itflew:cur", r);
  }, []);
  return cur;
}
