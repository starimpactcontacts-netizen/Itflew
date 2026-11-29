import type { Metadata } from "next";
import Link from "next/link";
import LegalPage from "@/components/LegalPage";
import { admin } from "@/lib/supabase/admin";
import { HEARD_OPTIONS, heardLabel, heardTokenOk } from "@/lib/email/heard";

export const metadata: Metadata = { title: "Thank you", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

// Landing page for the "How did you hear about us?" buttons in the order confirmation email.
export default async function Heard({ searchParams }: { searchParams: Promise<{ o?: string; s?: string; t?: string }> }) {
  const { o = "", s = "", t = "" } = await searchParams;
  let valid = false;
  try {
    valid = /^[A-Za-z0-9_-]{3,64}$/.test(o) && HEARD_OPTIONS.some(([k]) => k === s) && t.length > 0 && heardTokenOk(o, t);
  } catch {
    valid = false;
  }
  if (valid) {
    try {
      await admin().from("orders").update({ heard_from: s, heard_from_at: new Date().toISOString() }).eq("order_number", o);
    } catch {}
  }
  return (
    <LegalPage title={valid ? "Thank you!" : "Thanks for stopping by"}>
      <p>
        {valid ? (
          <>Got it: you found us through <strong>{heardLabel(s)}</strong>. That really helps a small brand like ours.</>
        ) : (
          "This link didn't work, but we appreciate you."
        )}
      </p>
      <p>Your Levitation Pod is on its way soon. In the meantime, learn the trick so you're ready the moment it arrives.</p>
      <p><Link href="/products/levitation-pod#tutorial">Watch the tutorial</Link></p>
    </LegalPage>
  );
}
