import type { Metadata } from "next";
import { redirect } from "next/navigation";
import AuthShell from "../AuthShell";
import JoinForm from "@/components/partner/JoinForm";
import { loadPartner, partnerSession } from "@/lib/partnerAuth";

export const metadata: Metadata = { title: "Join the Partner Program", alternates: { canonical: "/partners/join" } };

export default async function Join() {
  const s = await partnerSession();
  if (s.user && !s.needsMfa && (await loadPartner(s.user.id))) redirect("/partners/dashboard");
  return (
    <AuthShell title="Become a partner" lead="Takes 20 seconds. Earn 20% of every order made with your code.">
      <JoinForm />
    </AuthShell>
  );
}
