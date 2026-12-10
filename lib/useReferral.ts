"use client";

import { useEffect, useState } from "react";
import { REF_COOKIE } from "./affiliate";

// The partner code the visitor arrived with (itflew.com/CODE), or null.
export function useReferralCode() {
  const [ref, setRef] = useState<string | null>(null);
  useEffect(() => {
    setRef(document.cookie.match(new RegExp(`(?:^|; )${REF_COOKIE}=([A-Z0-9]{3,20})`))?.[1] ?? null);
  }, []);
  return ref;
}

// True when the visitor arrived through a partner link (free shipping).
export const useReferral = () => !!useReferralCode();
