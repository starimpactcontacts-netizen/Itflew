import { NextResponse, type NextRequest } from "next/server";
import { CUR_COOKIE, currencyForCountry } from "@/lib/currency";

// First visit: pick the display/checkout currency from the visitor's country. Never overrides a choice.
export function proxy(req: NextRequest) {
  const res = NextResponse.next();
  if (!req.cookies.get(CUR_COOKIE)) {
    const cur = currencyForCountry(req.headers.get("x-vercel-ip-country"));
    res.cookies.set(CUR_COOKIE, cur, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  return res;
}

export const config = {
  matcher: ["/((?!api|_next|admin|.*\\..*).*)"],
};
