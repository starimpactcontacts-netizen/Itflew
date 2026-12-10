// Shown the instant a tab is tapped, until its content arrives.
export default function Loading() {
  return (
    <section className="pt-sec pt-skel" aria-busy="true" aria-label="Loading">
      <i style={{ width: "42%", height: 34 }} />
      <i style={{ width: "78%" }} />
      <i style={{ height: 64, borderRadius: 14 }} />
      <i style={{ height: 64, borderRadius: 14 }} />
      <i style={{ height: 56, borderRadius: 12 }} />
    </section>
  );
}
