import Link from "next/link";
import { logOut } from "@/app/actions/partner";

export default function PartnerTop({ name, tab }: { name: string; tab: "overview" | "settings" }) {
  return (
    <header className="pt-bar">
      <p className="pt-kicker">It Flew! Partner</p>
      <h1 className="pt-t">Hi, {name.split(" ")[0]}</h1>
      <nav className="pt-tabs">
        <Link href="/partners/dashboard" className={tab === "overview" ? "on" : ""}>Overview</Link>
        <Link href="/partners/settings" className={tab === "settings" ? "on" : ""}>Settings</Link>
        <form action={logOut}><button>Log out</button></form>
      </nav>
    </header>
  );
}
