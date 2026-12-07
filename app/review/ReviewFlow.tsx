"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { startUpload, submitReview } from "./actions";
import type { ReviewMedia } from "@/lib/reviews";

type P = { slug: string; name: string; image: string };
type Up = ReviewMedia & { preview: string; name: string };

const Star = ({ on }: { on: boolean }) => (
  <svg viewBox="0 0 24 24" width="44" height="44" aria-hidden fill={on ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.4" strokeLinejoin="round">
    <path d="M12 2.8l2.8 5.9 6.4.8-4.7 4.4 1.2 6.4L12 17.2l-5.7 3.1 1.2-6.4-4.7-4.4 6.4-.8z" />
  </svg>
);

export default function ReviewFlow({ o, t, products, first: f0, last: l0, start }: { o: string; t: string; products: P[]; first: string; last: string; start: number }) {
  const [product, setProduct] = useState(products.length === 1 ? products[0].slug : "");
  const [step, setStep] = useState(start ? 1 : 0);
  const [rating, setRating] = useState(start);
  const [media, setMedia] = useState<Up[]>([]);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const [body, setBody] = useState("");
  const [first, setFirst] = useState(f0);
  const [last, setLast] = useState(l0);
  const [done, setDone] = useState<{ code: string | null } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [accept, setAccept] = useState("image/*");
  const p = products.find((x) => x.slug === product);

  const pick = (kind: "image" | "video") => {
    setAccept(kind === "image" ? "image/*" : "video/*");
    setTimeout(() => fileRef.current?.click(), 0);
  };

  const upload = async (files: FileList | null) => {
    if (!files?.length) return;
    setErr("");
    setBusy(true);
    const sb = createClient();
    for (const file of Array.from(files).slice(0, 6 - media.length)) {
      const res = await startUpload(o, t, file.type, file.size);
      if ("error" in res) { setErr(res.error ?? "Upload failed."); continue; }
      const { error } = await sb.storage.from("review-media").uploadToSignedUrl(res.path, res.token, file, { contentType: file.type });
      if (error) { setErr("Upload failed. Try again."); continue; }
      setMedia((m) => [...m, { path: res.path, type: res.kind, preview: URL.createObjectURL(file), name: file.name }]);
    }
    setBusy(false);
    if (fileRef.current) fileRef.current.value = "";
  };

  const submit = async () => {
    setErr("");
    setBusy(true);
    const res = await submitReview({ o, t, product, rating, body, first, last, media: media.map(({ path, type }) => ({ path, type })) });
    setBusy(false);
    if ("error" in res && res.error) return setErr(res.error);
    setDone({ code: res.code ?? null });
  };

  const left = products.filter((x) => x.slug !== product);

  if (done) {
    return (
      <main className="rv rv-msg">
        <h1>Thank you{first ? `, ${first}` : ""}</h1>
        <p>Your review of {p?.name} is live.</p>
        {done.code && (
          <div className="rv-code">
            <span>10% off your next order</span>
            <strong>{done.code}</strong>
            <small>One use. We also emailed it to you.</small>
          </div>
        )}
        {left.length > 0 ? (
          <button className="rv-btn" onClick={() => { setDone(null); setProduct(""); setStep(0); setRating(0); setMedia([]); setBody(""); }}>Review another item</button>
        ) : (
          <Link href={`/products/${product}`} className="rv-btn">See your review</Link>
        )}
      </main>
    );
  }

  return (
    <main className="rv">
      <div className="rv-top">
        {step > 0 ? (
          <button className="rv-icon" onClick={() => setStep(step - 1)} aria-label="Back">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M20 12H4M10 6l-6 6 6 6" /></svg>
          </button>
        ) : (
          <Link href="/" className="rv-icon" aria-label="Close">
            <svg viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden><path d="M5 5l14 14M19 5L5 19" /></svg>
          </Link>
        )}
        {step === 1 && <button className="rv-skip" onClick={() => setStep(2)}>Skip</button>}
      </div>

      <div className="rv-body">
        {step === 0 && !product && (
          <>
            <h1>Which item would you like to review?</h1>
            <div className="rv-pick">
              {products.map((x) => (
                <button key={x.slug} onClick={() => setProduct(x.slug)}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={x.image} alt="" />
                  <span>{x.name}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {step === 0 && product && (
          <>
            {p && <p className="rv-kicker">{p.name}</p>}
            <h1>How would you rate this item?</h1>
            <div className="rv-stars" role="radiogroup" aria-label="Rating">
              {[1, 2, 3, 4, 5].map((n) => (
                <button key={n} role="radio" aria-checked={rating === n} aria-label={`${n} star${n > 1 ? "s" : ""}`} onClick={() => { setRating(n); setStep(1); }}>
                  <Star on={n <= rating} />
                </button>
              ))}
            </div>
            <div className="rv-ends"><span>Dislike it</span><span>Love it!</span></div>
          </>
        )}

        {step === 1 && (
          <>
            <h1>Show it off</h1>
            <p className="rv-sub">We'd love to see it in action!</p>
            <div className="rv-box">
              <strong>Get 10% off your next purchase</strong>
              <button className="rv-btn rv-full" disabled={busy || media.length >= 6} onClick={() => pick("image")}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><rect x="3" y="3" width="18" height="18" /><circle cx="9" cy="9" r="1.6" /><path d="M3 18l6-6 4 4 3-3 5 5" /></svg>
                Add photos
              </button>
              <button className="rv-btn rv-full" disabled={busy || media.length >= 6} onClick={() => pick("video")}>
                <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden><rect x="3" y="3" width="18" height="18" /><path d="M10 8.5v7l5.5-3.5z" fill="currentColor" /></svg>
                Add video
              </button>
              <small>Whatever rating you give.</small>
            </div>
            <input ref={fileRef} type="file" accept={accept} multiple hidden onChange={(e) => upload(e.target.files)} />
            {busy && <p className="rv-sub">Uploading…</p>}
            {media.length > 0 && (
              <div className="rv-thumbs">
                {media.map((m) => (
                  <div key={m.path}>
                    {m.type === "video" ? <video src={m.preview} muted playsInline /> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.preview} alt="" />}
                    <button aria-label="Remove" onClick={() => setMedia((x) => x.filter((y) => y.path !== m.path))}>×</button>
                  </div>
                ))}
              </div>
            )}
            {media.length > 0 && <button className="rv-btn rv-full rv-next" onClick={() => setStep(2)}>Next</button>}
          </>
        )}

        {step === 2 && (
          <>
            <h1>Tell us more!</h1>
            <textarea className="rv-text" placeholder="Share your experience" value={body} maxLength={4000} onChange={(e) => setBody(e.target.value)} />
            <button className="rv-btn rv-full rv-next" disabled={body.trim().length < 2} onClick={() => setStep(3)}>Next</button>
          </>
        )}

        {step === 3 && (
          <>
            <h1>About you</h1>
            <div className="rv-names">
              <label><span>First name <i>*</i></span><input value={first} onChange={(e) => setFirst(e.target.value)} autoComplete="given-name" maxLength={60} /></label>
              <label><span>Last name</span><input value={last} onChange={(e) => setLast(e.target.value)} autoComplete="family-name" maxLength={60} /></label>
            </div>
            <p className="rv-legal">Your review is shown with your first name and last initial, marked as a verified buyer. By submitting, you agree to our <Link href="/terms">Terms</Link> and <Link href="/privacy">Privacy Policy</Link>.</p>
            <button className="rv-btn rv-full rv-next" disabled={busy || !first.trim()} onClick={submit}>{busy ? "Posting…" : "Done"}</button>
          </>
        )}

        {err && <p className="rv-err" role="alert">{err}</p>}
      </div>

      {product && (
        <div className="rv-bars" aria-hidden>
          {[0, 1, 2, 3].map((i) => <i key={i} className={i <= step ? "on" : ""} />)}
        </div>
      )}
    </main>
  );
}
