"use client";

// Cookieless visit counting (see app/api/e). The id lives only for this browser tab.
// A device that has opened the admin page is marked as the owner's and never counted.
const OWNER = "itflew-owner";

function sid() {
  try {
    let s = sessionStorage.getItem("itflew-sid");
    if (!s) { s = Math.random().toString(36).slice(2) + Date.now().toString(36); sessionStorage.setItem("itflew-sid", s); }
    return s;
  } catch { return null; }
}

export function markOwner() { try { localStorage.setItem(OWNER, "1"); } catch {} }

export function track(k: "view" | "cart", path = location.pathname) {
  try {
    if (localStorage.getItem(OWNER) === "1") return;
    if (navigator.webdriver) return;
    const s = sid();
    if (!s) return;
    const first = !sessionStorage.getItem("itflew-seen");
    sessionStorage.setItem("itflew-seen", "1");
    const body = JSON.stringify({ sid: s, k, p: path, r: first ? document.referrer : null });
    if (!navigator.sendBeacon?.("/api/e", new Blob([body], { type: "text/plain" }))) fetch("/api/e", { method: "POST", body, keepalive: true }).catch(() => {});
  } catch {}
}
