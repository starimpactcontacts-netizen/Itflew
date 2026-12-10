import type { Metadata } from "next";
import AuthShell from "../AuthShell";
import ForgotForm from "@/components/partner/ForgotForm";

export const metadata: Metadata = { title: "Reset your password", robots: { index: false, follow: false } };

export default function Forgot() {
  return (
    <AuthShell title="Forgot password" lead="Enter your account email and we'll send you a link to choose a new password.">
      <ForgotForm />
    </AuthShell>
  );
}
