import Link from "next/link";

const TABS = [["earnings", "Earnings", "/partners/dashboard"], ["toolkit", "Toolkit", "/partners/toolkit"], ["settings", "Settings", "/partners/settings"]] as const;

export default function PartnerTop({ name, tab }: { name: string; tab: (typeof TABS)[number][0] }) {
  return (
    <div className="pt-bar">
      <p className="pt-kicker">Partner account</p>
      <h1 className="pt-t">Hi, {name.split(" ")[0]}.</h1>
      <nav className="pt-tabs">
        {TABS.map(([k, l, h]) => <Link key={k} href={h} className={tab === k ? "on" : ""}>{l}</Link>)}
      </nav>
    </div>
  );
}
