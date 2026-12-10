"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const TABS = [["Earnings", "/partners/dashboard"], ["Toolkit", "/partners/toolkit"], ["Settings", "/partners/settings"]] as const;

// Tabs follow the address bar, so the tapped tab lights up at once while its page loads.
export default function PartnerTop({ name }: { name: string }) {
  const path = usePathname();
  return (
    <div className="pt-bar">
      <p className="pt-kicker">Partner account</p>
      <h1 className="pt-t">Hi, {name.split(" ")[0]}.</h1>
      <nav className="pt-tabs">
        {TABS.map(([l, h]) => <Link key={h} href={h} prefetch className={path.startsWith(h) ? "on" : ""}>{l}</Link>)}
      </nav>
    </div>
  );
}
