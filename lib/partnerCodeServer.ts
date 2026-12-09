import "server-only";
import { admin } from "@/lib/supabase/admin";
import { codeFormatProblem } from "./partnerCode";

// Why this code can't be used, or null if it's free. `mine` is the partner's current code (always allowed).
export async function codeProblem(code: string, mine?: string): Promise<string | null> {
  const f = codeFormatProblem(code);
  if (f) return f;
  if (code === mine) return null;
  const db = admin();
  const [{ data: taken }, { data: promo }] = await Promise.all([
    db.from("affiliates").select("code").eq("code", code).maybeSingle(),
    db.rpc("check_promo", { p_code: code }).then((r) => r, () => ({ data: 0 })),
  ]);
  if (taken || (typeof promo === "number" && promo > 0)) return "That code is taken. Try another.";
  return null;
}
