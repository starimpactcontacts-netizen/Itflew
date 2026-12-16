// Street reactions: silent clips (no audio track) that loop on their own
const CLIPS = [
  { src: "/videos/reaction-1.mp4", poster: "/videos/reaction-1-poster.webp", label: "A woman reacts on the street as a trick happens in front of her" },
  { src: "/videos/reaction-2.mp4", poster: "/videos/reaction-2-poster.webp", label: "A crowd at night reacts to a trick" },
];

export default function Reactions() {
  return (
    <section className="rx" id="reactions">
      <div className="mx-review-head">
        <p className="mx-review-eyebrow">Reactions</p>
        <h2 className="mx-review-title">Seen on the street</h2>
      </div>
      <div className="rx-row">
        {CLIPS.map((c) => (
          <div key={c.src} className="rx-card">
            <video src={c.src} poster={c.poster} autoPlay muted loop playsInline preload="metadata" aria-label={c.label} />
          </div>
        ))}
      </div>
    </section>
  );
}
