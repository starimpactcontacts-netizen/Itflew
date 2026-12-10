import Image from "next/image";
import Link from "next/link";
import { logOut } from "@/app/actions/partner";

export default function PartnerHeader({ signedIn }: { signedIn: boolean }) {
  return (
    <header className="ph">
      <Link href="/partners" className="ph-brand" aria-label="It Flew! Partners home">
        <Image src="/wordmark-white.png" alt="It Flew!" width={672} height={140} priority />
        <span>Partners</span>
      </Link>
      <nav className="ph-nav">
        <Link href="/" className="ph-shop">Shop</Link>
        {signedIn ? (
          <>
            <Link href="/partners/dashboard">Dashboard</Link>
            <form action={logOut}><button>Log out</button></form>
          </>
        ) : (
          <>
            <Link href="/partners/login">Log in</Link>
            <Link href="/partners#join" className="ph-join">Join</Link>
          </>
        )}
      </nav>
    </header>
  );
}
