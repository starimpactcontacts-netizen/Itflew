// Local-currency pricing. Each currency has its own fixed, rounded price list (what the customer sees is
// exactly what Stripe charges). Anything not listed falls back to US dollars.
export type Cur = "USD" | "EUR" | "GBP" | "SEK" | "NOK" | "DKK" | "CHF" | "CAD" | "AUD" | "NZD" | "PLN";

type Table = { locale: string; name: string; prices: Record<string, number>; ship: number; express: number; decimals: 0 | 2 };

export const CURRENCIES: Record<Cur, Table> = {
  USD: { locale: "en-US", name: "US dollar", prices: { "fly-thread": 19, "fly-ring": 29, "fly-thread-pro": 49, "fly-thread-max": 120, "fly-thread-pro-2026": 32 }, ship: 7, express: 20, decimals: 2 },
  EUR: { locale: "de-DE", name: "Euro", prices: { "fly-thread": 19, "fly-ring": 29, "fly-thread-pro": 49, "fly-thread-max": 119, "fly-thread-pro-2026": 32 }, ship: 7, express: 20, decimals: 2 },
  GBP: { locale: "en-GB", name: "British pound", prices: { "fly-thread": 16, "fly-ring": 25, "fly-thread-pro": 42, "fly-thread-max": 99, "fly-thread-pro-2026": 27 }, ship: 6, express: 17, decimals: 2 },
  SEK: { locale: "sv-SE", name: "Swedish krona", prices: { "fly-thread": 199, "fly-ring": 299, "fly-thread-pro": 499, "fly-thread-max": 1199, "fly-thread-pro-2026": 329 }, ship: 69, express: 219, decimals: 0 },
  NOK: { locale: "nb-NO", name: "Norwegian krone", prices: { "fly-thread": 199, "fly-ring": 299, "fly-thread-pro": 499, "fly-thread-max": 1199, "fly-thread-pro-2026": 329 }, ship: 69, express: 219, decimals: 0 },
  DKK: { locale: "da-DK", name: "Danish krone", prices: { "fly-thread": 129, "fly-ring": 199, "fly-thread-pro": 329, "fly-thread-max": 799, "fly-thread-pro-2026": 219 }, ship: 49, express: 149, decimals: 0 },
  CHF: { locale: "de-CH", name: "Swiss franc", prices: { "fly-thread": 17, "fly-ring": 26, "fly-thread-pro": 44, "fly-thread-max": 109, "fly-thread-pro-2026": 29 }, ship: 6, express: 18, decimals: 2 },
  CAD: { locale: "en-CA", name: "Canadian dollar", prices: { "fly-thread": 26, "fly-ring": 39, "fly-thread-pro": 67, "fly-thread-max": 165, "fly-thread-pro-2026": 45 }, ship: 10, express: 28, decimals: 2 },
  AUD: { locale: "en-AU", name: "Australian dollar", prices: { "fly-thread": 29, "fly-ring": 45, "fly-thread-pro": 75, "fly-thread-max": 185, "fly-thread-pro-2026": 49 }, ship: 11, express: 32, decimals: 2 },
  NZD: { locale: "en-NZ", name: "New Zealand dollar", prices: { "fly-thread": 32, "fly-ring": 49, "fly-thread-pro": 82, "fly-thread-max": 199, "fly-thread-pro-2026": 55 }, ship: 12, express: 35, decimals: 2 },
  PLN: { locale: "pl-PL", name: "Polish złoty", prices: { "fly-thread": 79, "fly-ring": 119, "fly-thread-pro": 199, "fly-thread-max": 479, "fly-thread-pro-2026": 129 }, ship: 29, express: 85, decimals: 0 },
};

export const CUR_CODES = Object.keys(CURRENCIES) as Cur[];
export const CUR_COOKIE = "itflew-cur";

const EURO = "AT BE HR CY EE FI FR DE GR IE IT LV LT LU MT NL PT SK SI ES MC SM VA AD ME XK".split(" ");
const BY_COUNTRY: Record<string, Cur> = { GB: "GBP", IM: "GBP", JE: "GBP", GG: "GBP", SE: "SEK", NO: "NOK", DK: "DKK", GL: "DKK", FO: "DKK", CH: "CHF", LI: "CHF", CA: "CAD", AU: "AUD", NZ: "NZD", PL: "PLN" };

export function currencyForCountry(cc: string | null | undefined): Cur {
  const c = (cc || "").toUpperCase();
  if (EURO.includes(c)) return "EUR";
  return BY_COUNTRY[c] ?? "USD";
}

export const isCur = (v: unknown): v is Cur => typeof v === "string" && v in CURRENCIES;
export const asCur = (v: unknown): Cur => (typeof v === "string" && isCur(v.toUpperCase()) ? (v.toUpperCase() as Cur) : "USD");

// Major units (e.g. 49 for $49). Unknown slug -> USD table price so nothing is ever free.
export const unitPrice = (slug: string, cur: Cur) => CURRENCIES[cur].prices[slug] ?? CURRENCIES.USD.prices[slug] ?? 0;
export const shipPrice = (cur: Cur) => CURRENCIES[cur].ship;
export const expressPrice = (cur: Cur) => CURRENCIES[cur].express;

export function fmt(major: number, cur: Cur) {
  const t = CURRENCIES[cur];
  const d = t.decimals === 0 && Number.isInteger(major) ? 0 : 2;
  try {
    return new Intl.NumberFormat(t.locale, { style: "currency", currency: cur, minimumFractionDigits: d, maximumFractionDigits: d }).format(major);
  } catch {
    return `${major.toFixed(d)} ${cur}`;
  }
}
// From minor units (cents/öre), as stored by Stripe.
export const fmtMinor = (minor: number, cur: string) => fmt(minor / 100, asCur(cur));
