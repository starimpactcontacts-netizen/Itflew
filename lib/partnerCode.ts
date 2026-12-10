// Partner code rules, shared by the browser (instant feedback) and the server (the real check).
export const CODE_CHANGE_DAYS = 10;
export const cleanCode = (v: string) => v.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 20);

const RESERVED = /^(ITFLEW|OFFICIAL|SUPPORT|ADMIN|STAFF|TEAM|STAFF|HELP)|^(FLYTHREAD|FLYTHREADPRO|FLYRING|WELCOME|WELCOME10|FREE|FREESHIPPING|FREESHIP|TEST|NULL|ABOUT|CHECKOUT|CONTACT|HEARD|PARTNERS|PARTNER|PRIVACY|PRODUCTS|PRODUCT|REVIEW|REVIEWS|TERMS|TRACK|WISHLIST|LEARN|TUTORIALS|SHOP|CART|BAG|LOGIN|ACCOUNT|BLOG|API|SITEMAP|ROBOTS|SHIPPING|RETURNS|FAQ|PRESS|STORE|ORDERS|ORDER|SEARCH|JOIN|PRO|MINI)$/; // also site page names, since itflew.com/CODE is a partner link

export function codeFormatProblem(code: string): string | null {
  if (!/^[A-Z0-9]{3,20}$/.test(code)) return "Use 3–20 letters or numbers.";
  if (RESERVED.test(code)) return "That code is reserved. Try another.";
  return null;
}

const A = ["FLY", "FLOAT", "HOVER", "GHOST", "MAGIC", "LEVI", "ANTI", "SKY", "MOON", "NOVA", "VOID", "AERO", "SPELL", "WIZ", "MYST", "ZERO"];
const B = ["CAN", "KING", "BOSS", "GANG", "LAB", "CLUB", "HAND", "TRICK", "MOVE", "ZONE", "WAVE", "CREW", "MODE", "DROP"];
const pick = <T,>(l: T[]) => l[Math.floor(Math.random() * l.length)];
export const randomCode = () => `${pick(A)}${pick(B)}${Math.random() < 0.6 ? Math.floor(10 + Math.random() * 90) : ""}`;
