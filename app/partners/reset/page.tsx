import type { Metadata } from "next";
import Link from "next/link";
import AuthShell from "../AuthShell";
import ResetForm from "@/components/partner/ResetForm";

export const metadata: Metadata = { title: "Choose a new password", robots: { index: false, follow: false } };

export default async function Reset({ searchParams }: { searchParams: Promise<{ th?: string }> }) {
  const { th = "" } = await searchParams;
  return (
    <AuthShell title="New password">
      {/^[A-Za-z0-9_-]{10,200}$/.test(th) ? <ResetForm th={th} /> : <p className="pt-lead">This link isn&apos;t complete. <Link href="/partners/forgot">Ask for a new one</Link>.</p>}
    </AuthShell>
  );
}
