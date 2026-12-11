"use client";

import { track } from "@/lib/track";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { cleanItems, itemCount, MAX_LINE_QTY, type CartItems } from "@/lib/cart";

type CartCtx = {
  items: CartItems;
  qty: number; // total units across products
  add: (n?: number, slug?: string) => void;
  setItem: (slug: string, n: number) => void;
  clear: () => void;
  open: boolean;
  setOpen: (v: boolean) => void;
};

const Ctx = createContext<CartCtx | null>(null);
const KEY = "itflew-cart";
const OLD_KEY = "itflew-cart-itr"; // single-product cart from before

const save = (items: CartItems) => {
  try {
    localStorage.setItem(KEY, JSON.stringify(items));
  } catch {}
};

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItems>({});
  const [open, setOpen] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) return setItems(cleanItems(JSON.parse(raw)));
      const old = Number(localStorage.getItem(OLD_KEY));
      if (old > 0) {
        const migrated = cleanItems({ "fly-thread": old });
        setItems(migrated);
        save(migrated);
        localStorage.removeItem(OLD_KEY);
      }
    } catch {}
  }, []);

  const setItem = useCallback((slug: string, n: number) => {
    setItems((cur) => {
      const next = cleanItems({ ...cur, [slug]: Math.max(0, Math.min(MAX_LINE_QTY, Math.floor(n))) });
      save(next);
      return next;
    });
  }, []);

  const add = useCallback((n = 1, slug = "fly-thread") => {
    setItems((cur) => {
      const next = cleanItems({ ...cur, [slug]: Math.min(MAX_LINE_QTY, (cur[slug] ?? 0) + n) });
      save(next);
      return next;
    });
    setOpen(true);
    track("cart");
  }, []);

  const clear = useCallback(() => {
    setItems({});
    save({});
  }, []);

  return <Ctx.Provider value={{ items, qty: itemCount(items), add, setItem, clear, open, setOpen }}>{children}</Ctx.Provider>;
}

export function useCart() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useCart must be inside CartProvider");
  return c;
}
