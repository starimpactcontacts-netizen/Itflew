import { NextRequest, NextResponse } from "next/server";

export const dynamic = "force-dynamic";

// Visitor's country from Vercel's edge (ISO 3166-1 alpha-2), used to suggest a language.
export function GET(req: NextRequest) {
  const country = (req.headers.get("x-vercel-ip-country") || "").toUpperCase();
  return NextResponse.json({ country }, { headers: { "Cache-Control": "private, no-store" } });
}
