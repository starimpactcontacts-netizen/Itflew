"use client";

import { useEffect, useState } from "react";
import { deliveryWindow, fmtDay } from "@/lib/delivery";

type Geo = { city: string | null; region: string | null; country: string | null };
let pending: Promise<Geo | null> | null = null;

function loadGeo(): Promise<Geo | null> {
  try {
    const c = sessionStorage.getItem("itflew-geo");
    if (c) return Promise.resolve(JSON.parse(c));
  } catch {}
  pending ??= fetch("/api/geo")
    .then((r) => (r.ok ? r.json() : null))
    .then((g: Geo | null) => {
      try { if (g) sessionStorage.setItem("itflew-geo", JSON.stringify(g)); } catch {}
      return g;
    })
    .catch(() => null);
  return pending;
}

function placeName(g: Geo | null) {
  if (!g) return null;
  if (g.city) return g.city;
  if (g.country) {
    try { return new Intl.DisplayNames(["en"], { type: "region" }).of(g.country) ?? null; } catch { return null; }
  }
  return null;
}

// Personal delivery estimate: dated window plus the visitor's city when known.
export function useDelivery() {
  const [place, setPlace] = useState<string | null>(null);
  const [range, setRange] = useState<string | null>(null);
  const [by, setBy] = useState<string | null>(null);
  const [expressRange, setExpressRange] = useState<string | null>(null);
  const [xmas, setXmas] = useState(false); // express still lands by Dec 24
  const [expressBy, setExpressBy] = useState<string | null>(null);

  useEffect(() => {
    const { from, to } = deliveryWindow();
    setRange(`${fmtDay(from)} – ${fmtDay(to)}`);
    setBy(fmtDay(to));
    const x = deliveryWindow(new Date(), true);
    setExpressRange(`${fmtDay(x.from)} – ${fmtDay(x.to)}`);
    setExpressBy(fmtDay(x.to));
    const now = new Date();
    setXmas(now.getMonth() === 11 && x.to.getMonth() === 11 && x.to.getDate() <= 24);
    let live = true;
    loadGeo().then((g) => live && setPlace(placeName(g)));
    return () => { live = false; };
  }, []);

  return { place, range, by, expressRange, xmas, expressBy };
}
