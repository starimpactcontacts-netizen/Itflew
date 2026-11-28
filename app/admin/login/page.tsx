import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { sessionEmail } from "@/lib/admin/session";
import LoginForm from "./LoginForm";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };
export const dynamic = "force-dynamic";

export default async function AdminLogin() {
  if (await sessionEmail()) redirect("/admin");
  return (
    <main className="ad-login">
      <div className="ad-login-card">
        <p className="ad-brand">IT FLEW!</p>
        <h1>Store admin</h1>
        <LoginForm />
      </div>
    </main>
  );
}
