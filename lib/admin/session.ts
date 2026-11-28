import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

const COOKIE = "itf_admin";
const DAYS = 14;

// Sessions are signed with a key derived from the server-only Supabase service key: nothing new to configure.
function key() {
  const base = process.env.SUPABASE_SERVICE_ROLE_KEY ?? process.env.SUPABASE_SECRET_KEY;
  if (!base) throw new Error("SUPABASE_SERVICE_ROLE_KEY is not set");
  return createHmac("sha256", base).update("itflew-admin-session-v1").digest();
}

const sign = (payload: string) => createHmac("sha256", key()).update(payload).digest("base64url");

export async function startSession(email: string) {
  const exp = Date.now() + DAYS * 864e5;
  const payload = `${Buffer.from(email).toString("base64url")}.${exp}`;
  (await cookies()).set(COOKIE, `${payload}.${sign(payload)}`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: DAYS * 86400,
  });
}

export async function endSession() {
  (await cookies()).delete(COOKIE);
}

export async function sessionEmail(): Promise<string | null> {
  const raw = (await cookies()).get(COOKIE)?.value;
  if (!raw) return null;
  const parts = raw.split(".");
  if (parts.length !== 3) return null;
  const [user, exp, sig] = parts;
  const want = Buffer.from(sign(`${user}.${exp}`));
  const got = Buffer.from(sig);
  if (want.length !== got.length || !timingSafeEqual(want, got)) return null;
  if (!(Number(exp) > Date.now())) return null;
  return Buffer.from(user, "base64url").toString();
}

export async function requireAdmin() {
  const email = await sessionEmail();
  if (!email) redirect("/admin/login");
  return email;
}
