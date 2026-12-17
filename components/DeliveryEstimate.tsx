"use client";

import { fmt, shipPrice, type Cur } from "@/lib/currency";
import { useReferral } from "@/lib/useReferral";
import { useCurrency } from "@/lib/useCurrency";
import { useDelivery } from "./useDelivery";

// Shown before any details are entered: when it arrives, where, and what it costs.
export default function DeliveryEstimate({ shipping, currency }: { shipping?: number; currency?: Cur }) {
  const { place, range, expressRange, xmas } = useDelivery();
  const visitor = useCurrency();
  const cur = currency ?? visitor;
  const free = useReferral();
  const ship = shipping ?? (free ? 0 : shipPrice(cur));
  return (
    <div className="de">
      <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden>
        <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4z" />
      </svg>
      <div>
        <p className="de-when">Arrives {range ?? "in 7–15 business days"}</p>
        <p className="de-where">
          Standard shipping{place ? <> to <strong>{place}</strong></> : null} ·<span translate="no"> {ship ? fmt(ship, cur) : "Free"}</span>
        </p>
        {xmas && expressRange && <p className="de-xmas">Need it for Christmas? Express arrives {expressRange.replace(/\b(Mon|Tue|Wed|Thu|Fri|Sat|Sun), /g, "")}. Pick it at checkout.</p>}
        <p className="de-note">Holiday season: ships within 1–3 business days with tracking. Timing depends on your location.</p>
      </div>
    </div>
  );
}
