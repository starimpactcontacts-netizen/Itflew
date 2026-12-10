import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell from "../AuthShell";
import LoginForm from "@/components/partner/LoginForm";
import { partnerSession } from "@/lib/partnerAuth";

export const metadata: Metadata = { title: "Partner log in", robots: { index: false, follow: true } };

export default async function Login() {
  const s = await partnerSession();
  if (s.user && !s.needsMfa) redirect("/partners/dashboard");
  return (
    <AuthShell title={s.needsMfa ? "Two-step login" : "Log in"}>
      <LoginForm twoStep={!!s.user && s.needsMfa} />
    </AuthShell>
  );
}
