import { NextResponse } from "next/server";
import { admin } from "@/lib/supabase/admin";

// Daily Vercel cron: a tiny read keeps the free Supabase project from pausing (a paused database drops orders).
export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const { error } = await admin().from("orders").select("id", { head: true, count: "exact" }).limit(1);
    return NextResponse.json({ ok: !error });
  } catch {
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
