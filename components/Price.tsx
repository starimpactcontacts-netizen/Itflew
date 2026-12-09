"use client";

import { fmt, shipPrice, unitPrice } from "@/lib/currency";
import { useCurrency } from "@/lib/useCurrency";
import { useReferral } from "@/lib/useReferral";

// Product price in the visitor's currency. Never translated (the translator would swap the symbol).
export default function Price({ slug, qty = 1 }: { slug: string; qty?: number }) {
  const cur = useCurrency();
  return <span translate="no">{fmt(unitPrice(slug, cur) * qty, cur)}</span>;
}

// Flat shipping in the visitor's currency.
export function ShipPrice() {
  const cur = useCurrency();
  const free = useReferral();
  return <span translate="no">{free ? "Free" : fmt(shipPrice(cur), cur)}</span>;
}
