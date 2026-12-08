import Stars from "./Stars";
import TrustpilotBadge from "./TrustpilotBadge";
import type { Review, RatingSummary } from "@/lib/reviews";

const date = (iso: string) => new Date(iso).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

export default function Reviews({ reviews, summary }: { reviews: Review[]; summary: RatingSummary }) {
  const dist = [5, 4, 3, 2, 1].map((n) => ({ n, c: reviews.filter((r) => r.rating === n).length }));
  return (
    <section className="ps-sec rvw" id="reviews">
      <h2 className="ps-h2">Reviews</h2>
      {summary.count === 0 ? (
        <p className="rvw-empty">No reviews yet. Every review here comes from a verified buyer, invited by email after their order is delivered.</p>
      ) : (
        <>
          <div className="rvw-sum">
            <div className="rvw-avg">
              <strong>{summary.avg.toFixed(1)}</strong>
              <Stars value={summary.avg} size={20} />
              <span>{summary.count} review{summary.count === 1 ? "" : "s"}</span>
            </div>
            <ul className="rvw-dist">
              {dist.map(({ n, c }) => (
                <li key={n}>
                  <span>{n}</span>
                  <i><b style={{ width: `${summary.count ? (c / summary.count) * 100 : 0}%` }} /></i>
                  <span>{c}</span>
                </li>
              ))}
            </ul>
          </div>
          <ul className="rvw-list">
            {reviews.slice(0, 30).map((r) => (
              <li key={r.id}>
                <div className="rvw-head">
                  <Stars value={r.rating} size={15} />
                  <time dateTime={r.created_at}>{date(r.created_at)}</time>
                </div>
                <p className="rvw-name">{r.name} <span>Verified buyer</span></p>
                {r.body && <p className="rvw-body">{r.body}</p>}
                {r.media.length > 0 && (
                  <div className="rvw-media">
                    {r.media.map((m) =>
                      m.type === "video" ? (
                        <video key={m.path} src={m.url} controls playsInline preload="metadata" />
                      ) : (
                        <a key={m.path} href={m.url} target="_blank" rel="noopener">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={m.url} alt={`Photo from ${r.name}`} loading="lazy" />
                        </a>
                      )
                    )}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
      <p className="rvw-note">Reviews come only from verified buyers. Buyers who add a photo or video get 10% off their next order, whatever rating they give. We publish every review, good or bad, unless it breaks our terms.</p>
      <TrustpilotBadge className="tp-rvw" />
    </section>
  );
}
