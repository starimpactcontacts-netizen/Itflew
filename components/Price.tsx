"use client";

import { fmt, shipPrice, expressPrice, unitPrice } from "@/lib/currency";
import { useCurrency } from "@/lib/useCurrency";
import { useReferral } from "@/lib/useReferral";

// Product price in the visitor's currency. Never translated (the translator would swap the symbol).
export default function Price({ slug, qty = 1 }: { slug: string; qty?: number }) {
  const cur = useCurrency();
  return <span translate="no">{fmt(unitPrice(slug, cur) * qty, cur)}</span>;
}

// Flat shipping in the visitor's currency.
// Express fee; a partner code takes the standard fee off it.
export function ExpressPrice() {
  const cur = useCurrency();
  const free = useReferral();
  return <span translate="no">{fmt(expressPrice(cur) - (free ? shipPrice(cur) : 0), cur)}</span>;
}

export function ShipPrice() {
  const cur = useCurrency();
  const free = useReferral();
  return <span translate="no">{free ? "Free" : fmt(shipPrice(cur), cur)}</span>;
}
