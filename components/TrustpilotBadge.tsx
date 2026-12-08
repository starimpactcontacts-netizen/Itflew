export const TRUSTPILOT_URL = "https://www.trustpilot.com/review/itflew.com";

// Black-and-white link to our Trustpilot page. No score shown until there are reviews there.
export default function TrustpilotBadge({ className = "" }: { className?: string }) {
  return (
    <a href={TRUSTPILOT_URL} target="_blank" rel="noopener noreferrer" className={`tp-badge ${className}`} aria-label="Review us on Trustpilot (opens in a new tab)">
      <span className="tp-star" aria-hidden>
        <svg viewBox="0 0 24 24" width="14" height="14"><path d="M12 2.5l2.9 6.6 7.1.6-5.4 4.7 1.6 7-6.2-3.7-6.2 3.7 1.6-7L2 9.7l7.1-.6z" fill="currentColor" /></svg>
      </span>
      <span className="tp-text">Review us on <b>Trustpilot</b></span>
    </a>
  );
}
