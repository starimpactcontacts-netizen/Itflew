"use client";

import { usePathname } from "next/navigation";

// The store header steps aside in the partner area, which has its own.
export default function StoreOnly({ children }: { children: React.ReactNode }) {
  return usePathname().startsWith("/partners") ? null : <>{children}</>;
}
