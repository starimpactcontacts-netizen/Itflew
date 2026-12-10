export default function AuthShell({ kicker = "It Flew! Partners", title, lead, children }: { kicker?: string; title: string; lead?: string; children: React.ReactNode }) {
  return (
    <main className="pt">
      <div className="pt-auth">
        <p className="pt-kicker dark">{kicker}</p>
        <h1 className="pt-t">{title}</h1>
        {lead && <p className="pt-lead">{lead}</p>}
        {children}
      </div>
    </main>
  );
}
