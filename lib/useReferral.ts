"use client";

import { useEffect, useState } from "react";
import { REF_COOKIE } from "./affiliate";

// True when the visitor arrived through a partner link (itflew.com/r/CODE) (free shipping).
export function useReferral() {
  const [ref, setRef] = useState(false);
  useEffect(() => {
    setRef(new RegExp(`(?:^|; )${REF_COOKIE}=[A-Z0-9]{3,20}`).test(document.cookie));
  }, []);
  return ref;
}
