import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";
import { CUR_COOKIE, currencyForCountry } from "@/lib/currency";
import { SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL } from "@/lib/supabase/config";

// First visit: pick the display/checkout currency from the visitor's country. Never overrides a choice.
export async function proxy(req: NextRequest) {
  let res = NextResponse.next({ request: req });
  // Partner area: keep the login session fresh (Supabase rotates its tokens).
  if (req.nextUrl.pathname.startsWith("/partners")) {
    const sb = createServerClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
      cookies: {
        getAll: () => req.cookies.getAll(),
        setAll: (list) => {
          list.forEach(({ name, value }) => req.cookies.set(name, value));
          res = NextResponse.next({ request: req });
          list.forEach(({ name, value, options }) => res.cookies.set(name, value, options));
        },
      },
    });
    await sb.auth.getUser();
  }
  if (!req.cookies.get(CUR_COOKIE)) {
    const cur = currencyForCountry(req.headers.get("x-vercel-ip-country"));
    res.cookies.set(CUR_COOKIE, cur, { path: "/", maxAge: 31536000, sameSite: "lax" });
  }
  return res;
}

export const config = {
  matcher: ["/((?!api|_next|admin|.*\\..*).*)"],
};
