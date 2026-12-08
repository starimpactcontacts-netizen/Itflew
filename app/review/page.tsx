import type { Metadata } from "next";
import Link from "next/link";
import { admin } from "@/lib/supabase/admin";
import { checkToken, orderProducts } from "@/lib/reviews";
import { CATALOG } from "@/lib/products";
import ReviewFlow from "./ReviewFlow";
import ReviewLookup from "./ReviewLookup";
import BackButton from "@/components/BackButton";

export const metadata: Metadata = { title: "Write a review", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function ReviewPage({ searchParams }: { searchParams: Promise<Record<string, string | undefined>> }) {
  const sp = await searchParams;
  const o = sp.o ?? "";
  const t = sp.t ?? "";
  const start = Math.round(Number(sp.r)) || 0;

  let products: { slug: string; name: string; image: string }[] = [];
  let first = "";
  let last = "";
  if (o && t) {
    const db = admin();
    const { data: order } = await db.from("orders").select("order_number,items,shipping,status,review_token").eq("order_number", o).maybeSingle();
    if (order && order.status !== "cancelled" && (checkToken(o, t) || (order.review_token && order.review_token === t))) {
      const { data: done } = await db.from("reviews").select("product").eq("order_number", o);
      const reviewed = new Set((done ?? []).map((r) => r.product));
      products = orderProducts(order.items as Record<string, number> | null)
        .filter((s) => !reviewed.has(s))
        .map((s) => ({ slug: s, name: CATALOG[s].name, image: CATALOG[s].image }));
      const name = String((order.shipping as { name?: string } | null)?.name ?? "").trim().split(/\s+/);
      first = name[0] ?? "";
      last = name.length > 1 ? name[name.length - 1] : "";
      if (!products.length) {
        return (
          <main className="rv rv-msg">
            <BackButton />
            <h1>Thank you</h1>
            <p>You've already reviewed everything in this order.</p>
            <Link href="/" className="rv-btn">Back to It Flew!</Link>
          </main>
        );
      }
    }
  }

  if (!o && !t) return <ReviewLookup />;

  if (!products.length) {
    return (
      <main className="rv rv-msg">
        <BackButton />
        <h1>Link not valid</h1>
        <p>Reviews are open to verified buyers. Use the link in your review email, or write to support@itflew.com.</p>
        <Link href="/" className="rv-btn">Back to It Flew!</Link>
      </main>
    );
  }

  return <ReviewFlow o={o} t={t} products={products} first={first} last={last} start={start >= 1 && start <= 5 ? start : 0} />;
}
