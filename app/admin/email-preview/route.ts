import { NextResponse } from "next/server";
import { sessionEmail } from "@/lib/admin/session";
import { confirmationFor, sendEmail } from "@/lib/email/send";

export const dynamic = "force-dynamic";

const SAMPLE = {
  orderNumber: "IF000000",
  name: "Alex Sample",
  items: { "fly-thread": 1, "fly-ring": 1 },
  total: 4500,
  address: { line1: "123 Example Street", city: "Austin", state: "TX", postal_code: "78701", country: "US" },
  createdAt: new Date(),
};

// Admin-only. GET renders the order confirmation with a sample order; ?send=1 emails that preview to the signed-in admin.
export async function GET(req: Request) {
  const admin = await sessionEmail();
  if (!admin) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const send = new URL(req.url).searchParams.get("send") === "1";
  const email = confirmationFor(SAMPLE, send ? "[PREVIEW] " : "");
  if (!send) return NextResponse.json(email, { headers: { "Cache-Control": "no-store" } });
  try {
    const r = await sendEmail(admin, email);
    return NextResponse.json({ sent: true, to: admin, id: r.id });
  } catch (e) {
    return NextResponse.json({ sent: false, error: String(e instanceof Error ? e.message : e).slice(0, 300) }, { status: 500 });
  }
}
