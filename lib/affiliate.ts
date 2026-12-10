// Affiliate program constants, safe for the browser.
export const REF_COOKIE = "itflew-ref";
export const REF_DAYS = 30;
export const COMMISSION = 0.2; // 20% of what the customer pays (shipping is free on referred orders)
export const isRefCode = (v: unknown): v is string => typeof v === "string" && /^[A-Z0-9]{3,20}$/.test(v);
// A partner's own link: itflew.com/esper (short, lowercase, easy to say out loud).
export const refLink = (code: string, product?: string) => `https://itflew.com/${code.toLowerCase()}${product ? `?to=${product}` : ""}`;
export const refLinkShort = (code: string) => `itflew.com/${code.toLowerCase()}`;
