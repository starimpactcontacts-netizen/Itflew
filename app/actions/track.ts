"use server";

import { admin } from "@/lib/supabase/admin";

export type TrackedOrder = {
  order_number: string;
  status: "processing" | "shipped" | "out_for_delivery" | "delivered" | "cancelled";
  carrier: string | null;
  tracking_number: string | null;
  tracking_url: string | null;
  created_at: string;
  updated_at: string;
  items: Record<string, number> | null;
};

export type TrackState =
  | { kind: "found"; orders: TrackedOrder[] }
  | { kind: "error"; message: string }
  | null;

// Only order status details go back to the browser: never names, addresses, emails or amounts.
const FIELDS = "order_number,status,carrier,tracking_number,tracking_url,created_at,updated_at,items";
const BUSY = "Couldn't check right now. Try again in a minute.";

export async function trackOrder(_: TrackState, formData: FormData): Promise<TrackState> {
  const q = String(formData.get("q") ?? "").trim();
  if (!q || q.length > 254) return { kind: "error", message: "Enter your email, order number or tracking number." };

  let supabase;
  try {
    supabase = admin();
  } catch {
    return { kind: "error", message: BUSY };
  }
  const base = () => supabase.from("orders").select(FIELDS).order("created_at", { ascending: false }).limit(10);
  let query;
  if (q.includes("@")) {
    // exact email, ignoring case (escape LIKE wildcards so it can't match other addresses)
    query = base().ilike("email", q.replace(/[\\%_]/g, (c) => "\\" + c));
  } else {
    const code = q.replace(/^#/, "").replace(/\s+/g, "");
    if (/^if\d+$/i.test(code)) query = base().eq("order_number", code.toUpperCase());
    else if (/^[a-z0-9-]{6,64}$/i.test(code)) query = base().ilike("tracking_number", code);
    else return { kind: "error", message: "That doesn't look like an email, order number or tracking number." };
  }

  const { data, error } = await query;
  if (error) return { kind: "error", message: BUSY };
  const orders = (data ?? []) as TrackedOrder[];
  if (!orders.length) {
    return {
      kind: "error",
      message: /^#?\d{4}-\d{4}$/.test(q)
        ? "That's your payment receipt number. Use the order number starting with IF from your confirmation email, or your email address."
        : "We couldn't find an order with that. Check your confirmation email, or try the email you ordered with.",
    };
  }
  return { kind: "found", orders };
}
