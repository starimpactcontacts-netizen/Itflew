import { NextResponse } from "next/server";
import { sessionEmail } from "@/lib/admin/session";
import { heardLinks } from "@/lib/email/heard";
import { orderConfirmationEmail } from "@/lib/email/orderConfirmation";
import { deliveryWindow, fmtDay } from "@/lib/delivery";

export const dynamic = "force-dynamic";

// Admin-only: renders the order confirmation email with a sample order, for previewing the design.
export async function GET() {
  if (!(await sessionEmail())) return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  const { from, to } = deliveryWindow();
  const email = orderConfirmationEmail({
    orderNumber: "IF000000",
    name: "Alex Sample",
    quantity: 1,
    subtotal: 1900,
    discount: 0,
    shipping: 700,
    total: 2600,
    address: { line1: "123 Example Street", city: "Austin", state: "TX", postal_code: "78701", country: "US" },
    deliveryFrom: fmtDay(from),
    deliveryTo: fmtDay(to),
    heardLinks: heardLinks("IF000000"),
  });
  return NextResponse.json(email, { headers: { "Cache-Control": "no-store" } });
}
