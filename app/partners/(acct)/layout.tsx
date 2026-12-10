import PartnerTop from "../PartnerTop";
import { requirePartner } from "@/lib/partnerAuth";

// Greeting and tabs stay on screen while switching tabs; only the content below reloads.
export default async function AccountLayout({ children }: { children: React.ReactNode }) {
  const { partner } = await requirePartner();
  return (
    <main className="pt">
      <PartnerTop name={partner.name} />
      {children}
    </main>
  );
}
