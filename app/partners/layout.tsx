import PartnerHeader from "./PartnerHeader";
import { partnerSession } from "@/lib/partnerAuth";

export default async function PartnersLayout({ children }: { children: React.ReactNode }) {
  const s = await partnerSession().catch(() => null);
  return (
    <>
      <PartnerHeader signedIn={!!s?.user && !s.needsMfa} />
      {children}
    </>
  );
}
