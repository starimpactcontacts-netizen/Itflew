"use client";

import { usePathname } from "next/navigation";

// Storefront chrome (header, footer, bag, chat, cookie bar) stays off the private admin pages.
export default function PublicOnly({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  if (path.startsWith("/admin")) return null;
  return <>{children}</>;
}
