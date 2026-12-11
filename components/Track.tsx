"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { markOwner, track } from "@/lib/track";

// Counts one visit per page. On the admin page it marks this device as the owner's instead.
export default function Track() {
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith("/admin") && !path.startsWith("/admin/login")) return markOwner();
    track("view", path);
  }, [path]);
  return null;
}
