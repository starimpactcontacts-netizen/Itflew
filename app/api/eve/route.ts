import { NextResponse } from "next/server";
import { stripe, publishableKey } from "@/lib/stripe/server";

// Checkout bridge for the Eveholm store (eveholm.com), which shares this Stripe account.
// Prices and models are read from Eveholm's public content, never from the request,
// so callers can only open sessions for real models at the listed price.
const EVE = "https://eveholm.com";
const EVE_SB = "https://quzehjbasgalunchumfg.supabase.co";
const EVE_KEY = "sb_publishable_s4JZ4cyo_B06q1mxmkEuLQ_nAfNwiXV";
// Air freight in USD cents (2-3 weeks). Sea freight (3-4 weeks) is free unless the shop sets shipCents.
const AIR = 45000;
const AIR_NAME = "Air freight, 2-3 weeks";
const SEA_NAME = "Sea freight, 3-4 weeks";
const COUNTRIES = ["US", "CA", "GB", "IE", "AU", "NZ", "DE", "FR", "NL", "BE", "LU", "AT", "CH", "NO", "SE", "DK", "FI", "ES", "PT", "IT", "PL", "CZ", "GR", "RO", "HU", "BG", "HR", "SK", "SI", "LT", "LV", "EE", "CY", "MT"] as const;

type Card = { name?: string; media?: { url?: string; kind?: string } | null };
type Doc = { shop?: { price?: string; shipCents?: number }; design?: { cards?: Card[] }; products?: Record<string, { builds?: { name: string }[] }> };

const slugOf = (name: string) => (name.replace(/^eveholm\s+/i, "").trim() || name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);

// Shoppers in these countries pay in their own currency, which is what lets Klarna appear
// (a European Stripe account can only offer Klarna in the shopper's local currency).
const LOCAL: Record<string, string> = { EU: "eur", GR: "eur", SK: "eur", SI: "eur", EE: "eur", LV: "eur", LT: "eur", HR: "eur", CY: "eur", MT: "eur", BG: "eur", RO: "ron", HU: "eur", IE: "eur", DE: "eur", FR: "eur", NL: "eur", BE: "eur", LU: "eur", AT: "eur", FI: "eur", ES: "eur", PT: "eur", IT: "eur", GB: "gbp", CH: "chf", NO: "nok", SE: "sek", DK: "dkk", PL: "pln", CZ: "czk" };
const STEP: Record<string, number> = { eur: 10, gbp: 10, chf: 10, pln: 10, ron: 100, nok: 100, sek: 100, dkk: 100, czk: 100 };
const KLARNA = new Set(["AT", "BE", "CH", "CZ", "DE", "DK", "ES", "FI", "FR", "GB", "IE", "IT", "NL", "NO", "PL", "PT", "RO", "SE"]);

async function rates(): Promise<Record<string, number> | null> {
  try {
    const r = await fetch("https://api.frankfurter.dev/v1/latest?base=USD&symbols=EUR,GBP,CHF,NOK,SEK,DKK,PLN,CZK,RON", { next: { revalidate: 21600 } });
    if (!r.ok) return null;
    return ((await r.json()) as { rates?: Record<string, number> }).rates ?? null;
  } catch {
    return null;
  }
}

// Converts USD cents to the shopper's currency, rounded down to a clean price. Falls back to USD.
async function localize(country: unknown, usd: number, ship: number) {
  const cc = typeof country === "string" ? country.toUpperCase() : "";
  const cur = LOCAL[cc];
  const rate = cur ? (await rates())?.[cur.toUpperCase()] : undefined;
  if (!cur || !rate || !(rate > 0)) return { currency: "usd", amount: usd, ship, country: cc, klarna: false };
  const step = STEP[cur] * 100;
  const amount = Math.floor((usd * rate) / step) * step;
  const unit = ship * rate >= step * 10 ? step : 100;
  const shipL = ship ? Math.floor((ship * rate) / unit) * unit : 0;
  return { currency: cur, amount, ship: shipL, country: cc, klarna: KLARNA.has(cc) };
}

// Klarna's real plans for this price, from Stripe's own messaging: the headline text, and the lowest
// monthly instalment in minor units (financing over months, or interest-free instalments 30 days apart).
type Plan = { installment_amount?: number; number_of_installments?: number; interval?: { frequency?: number; unit?: string } };
async function monthly(amount: number, currency: string, country: string, pk: string): Promise<{ text: string; amount: number }> {
  try {
    const u = `https://ppm.stripe.com/config?amount=${amount}&currency=${currency.toUpperCase()}&country=${country}&locale=en&key=${encodeURIComponent(pk)}&payment_methods[0]=klarna`;
    const r = await fetch(u, { headers: { Origin: EVE, Referer: `${EVE}/` }, next: { revalidate: 3600 } });
    if (!r.ok) return { text: "", amount: 0 };
    const j = (await r.json()) as { content?: { promotion?: { message?: string } }; payment_plan_groups?: { payment_plans?: Plan[] }[] };
    const each = (j.payment_plan_groups ?? []).flatMap((g) => g.payment_plans ?? [])
      .filter((p) => (p.number_of_installments ?? 0) > 1 && ((p.interval?.unit === "month" && p.interval.frequency === 1) || (p.interval?.unit === "day" && p.interval.frequency === 30)))
      .map((p) => p.installment_amount ?? 0).filter((n) => n > 0);
    return { text: (j.content?.promotion?.message ?? "").slice(0, 80), amount: each.length ? Math.min(...each) : 0 };
  } catch {
    return { text: "", amount: 0 };
  }
}

async function loadEve(): Promise<Doc | null> {
  try {
    const r = await fetch(`${EVE_SB}/rest/v1/eve_content?id=eq.home&select=doc`, { headers: { apikey: EVE_KEY, Authorization: `Bearer ${EVE_KEY}` }, cache: "no-store" });
    if (!r.ok) return null;
    return ((await r.json()) as { doc: Doc }[])?.[0]?.doc ?? null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { slug?: unknown; build?: unknown; adult?: unknown; country?: unknown; plan?: unknown; delivery?: unknown; page?: unknown };
    if (body.adult !== true) return NextResponse.json({ error: "Please confirm you are 18 or older." }, { status: 400 });
    const doc = await loadEve();
    const card = doc?.design?.cards?.find((c) => c.name && slugOf(c.name) === body.slug);
    const amount = Math.round(Number(String(doc?.shop?.price ?? "").replace(/[^0-9.]/g, "")) * 100);
    if (!card?.name || !(amount >= 100)) return NextResponse.json({ error: "This model is not available." }, { status: 400 });
    const name = card.name;
    const slug = slugOf(name);
    const builds = doc?.products?.[slug]?.builds?.map((b) => b.name) ?? [];
    const build = typeof body.build === "string" && builds.includes(body.build) ? body.build : builds[0] ?? "";
    const sc = Number(doc?.shop?.shipCents);
    const ship = Number.isInteger(sc) && sc >= 0 && sc < 100000 ? sc : 0;
    const ref = "EH" + Math.floor(100000 + Math.random() * 900000);
    const air = body.delivery === "air";
    const loc = await localize(body.country, amount, air ? AIR : ship);
    const meta = { product: "eveholm", model: slug, build, order_number: ref, delivery: air ? "air" : "sea", usd_price: String(amount / 100) };
    // "Payment plan" opens Klarna only; it needs a country where Klarna works in the local currency.
    const eu = String(body.country).toUpperCase() === "EU" && loc.currency === "eur";
    const klarnaOnly = body.plan === true && (loc.klarna || eu);
    const open = (klarna: boolean) => stripe().checkout.sessions.create({
      mode: "payment",
      // Charge exactly the currency shown on eveholm.com; no second conversion on Stripe's page.
      adaptive_pricing: { enabled: false },
      ...(klarna ? { allowed_payment_method_types: ["klarna" as const] } : { excluded_payment_method_types: ["paypal" as const, "amazon_pay" as const] }),
      line_items: [{ quantity: 1, price_data: { currency: loc.currency, unit_amount: loc.amount, product_data: { name, description: build ? `Series 1, ${build}` : "Series 1" } } }],
      shipping_address_collection: { allowed_countries: [...COUNTRIES] },
      shipping_options: [{ shipping_rate_data: { type: "fixed_amount", display_name: air ? AIR_NAME : SEA_NAME, fixed_amount: { amount: loc.ship, currency: loc.currency } } }],
      phone_number_collection: { enabled: true },
      custom_text: { submit: { message: "By paying you confirm you are 18 or older. Ships in one plain, unmarked box." } },
      metadata: meta,
      payment_intent_data: { metadata: meta, description: `${name} order ${ref}` },
      branding_settings: { display_name: "EVEHOLM", background_color: "#ffffff", button_color: "#111111", border_style: "rounded" },
      success_url: `${EVE}/shop/thanks?s={CHECKOUT_SESSION_ID}`,
      cancel_url: `${EVE}/shop/${slug}`,
    });
    // page: the checkout on eveholm.com itself. Same order, but every field sits on Eveholm's own page
    // and the shopper can still switch delivery there. Anything wrong falls through to Stripe's hosted page.
    if (body.page === true) {
      try {
        const other = await localize(body.country, amount, air ? ship : AIR);
        const rate = (isAir: boolean, cents: number) => ({ shipping_rate_data: { type: "fixed_amount" as const, display_name: isAir ? AIR_NAME : SEA_NAME, fixed_amount: { amount: cents, currency: loc.currency } } });
        const options = other.currency === loc.currency ? [rate(air, loc.ship), rate(!air, other.ship)] : [rate(air, loc.ship)];
        const pk = publishableKey();
        const cs = await stripe().checkout.sessions.create({
          mode: "payment",
          ui_mode: "elements",
          adaptive_pricing: { enabled: false },
          ...(klarnaOnly ? { allowed_payment_method_types: ["klarna" as const] } : { excluded_payment_method_types: ["paypal" as const, "amazon_pay" as const] }),
          line_items: [{ quantity: 1, price_data: { currency: loc.currency, unit_amount: loc.amount, product_data: { name, description: build ? `Series 1, ${build}` : "Series 1" } } }],
          shipping_address_collection: { allowed_countries: [...COUNTRIES] },
          shipping_options: options,
          phone_number_collection: { enabled: true },
          metadata: meta,
          payment_intent_data: { metadata: meta, description: `${name} order ${ref}` },
          wallet_options: { link: { display: "never" } },
          return_url: `${EVE}/shop/thanks?s={CHECKOUT_SESSION_ID}`,
        });
        if (cs.client_secret && pk) return NextResponse.json({ cs: cs.client_secret, pk });
      } catch (e) {
        console.error("eve page checkout", (e as Error).message);
      }
    }
    // If Klarna alone is refused, fall back to the normal checkout rather than an error.
    const session = await open(klarnaOnly).catch((e) => {
      if (!klarnaOnly) throw e;
      console.error("eve klarna checkout", e);
      return open(false);
    });
    return NextResponse.json({ url: session.url });
  } catch (e) {
    console.error("eve checkout", e);
    return NextResponse.json({ error: "Checkout is unavailable right now. Try again shortly." }, { status: 502 });
  }
}

// Order lookup for Eveholm: by checkout session id (thank-you page), or by order number + email (order tracking).
// Returns the buyer's own order details only to someone who already holds the session id or both ref and email.
type Ship = { name?: string | null; address?: Record<string, string | null> | null } | null;
function shape(cs: import("stripe").Stripe.Checkout.Session) {
  const x = cs as unknown as { collected_information?: { shipping_details?: Ship }; shipping_details?: Ship };
  // The delivery the shopper ended up paying for, which they can change at checkout.
  const rate = cs.shipping_cost?.shipping_rate;
  const chosen = rate && typeof rate === "object" ? rate.display_name : null;
  const sh = x.collected_information?.shipping_details ?? x.shipping_details ?? null;
  return {
    paid: cs.payment_status === "paid",
    open: cs.status === "open",
    ref: cs.metadata?.order_number ?? null,
    email: cs.customer_details?.email ?? null,
    model: cs.metadata?.model ?? null,
    build: cs.metadata?.build ?? null,
    delivery: chosen === AIR_NAME ? "air" : chosen === SEA_NAME ? "sea" : cs.metadata?.delivery ?? null,
    name: sh?.name ?? cs.customer_details?.name ?? null,
    phone: cs.customer_details?.phone ?? null,
    address: sh?.address ?? null,
    amount: (cs.amount_total ?? 0) / 100,
    currency: cs.currency ?? "usd",
    created: new Date(cs.created * 1000).toISOString(),
  };
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const s = q.get("s") ?? "";
  try {
    if (q.has("quote")) {
      // Local price for the product page: currency, amount in minor units, and whether Klarna applies.
      const doc = await loadEve();
      const usd = Math.round(Number(String(doc?.shop?.price ?? "").replace(/[^0-9.]/g, "")) * 100);
      if (!(usd >= 100)) return NextResponse.json({ currency: "usd", amount: 0, klarna: false });
      let loc = await localize(q.get("country"), usd, AIR);
      let month = { text: "", amount: 0 };
      let home = "";
      if (loc.country === "EU") {
        // Euro prices for the whole EU. Klarna needs a real country, so use the shopper's own.
        const own = await localize(q.get("from"), usd, AIR);
        if (own.klarna && own.currency === "eur") loc = own;
        else if (own.klarna) {
          // Klarna there works only in the local currency: show that plan in euros, and name the region that has it.
          const m = await monthly(own.amount, own.currency, own.country, publishableKey());
          if (m.amount) { month = { text: "", amount: Math.round((m.amount * loc.amount) / own.amount) }; home = own.country; }
        }
      }
      const pk = loc.klarna ? publishableKey() : "";
      if (pk) month = await monthly(loc.amount, loc.currency, loc.country, pk);
      return NextResponse.json({ currency: loc.currency, amount: loc.amount, air: loc.ship, country: loc.country, klarna: loc.klarna, pk, monthly: month.text, month: month.amount, home }, { headers: { "Cache-Control": "public, s-maxage=3600" } });
    }
    if (s) {
      if (!/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(s)) return NextResponse.json({ paid: false }, { status: 400 });
      const cs = await stripe().checkout.sessions.retrieve(s, { expand: ["shipping_cost.shipping_rate"] });
      if (cs.metadata?.product !== "eveholm") return NextResponse.json({ paid: false }, { status: 404 });
      return NextResponse.json(shape(cs));
    }
    const ref = (q.get("ref") ?? "").toUpperCase();
    const email = (q.get("email") ?? "").trim().toLowerCase();
    if (!/^EH\d{6}$/.test(ref) || !email.includes("@")) return NextResponse.json({ paid: false }, { status: 400 });
    const found = await stripe().paymentIntents.search({ query: `metadata['order_number']:'${ref}' AND metadata['product']:'eveholm'`, limit: 1 });
    const pi = found.data[0];
    if (!pi) return NextResponse.json({ paid: false }, { status: 404 });
    const cs = (await stripe().checkout.sessions.list({ payment_intent: pi.id, limit: 1, expand: ["data.shipping_cost.shipping_rate"] })).data[0];
    if (!cs || (cs.customer_details?.email ?? "").toLowerCase() !== email) return NextResponse.json({ paid: false }, { status: 404 });
    return NextResponse.json(shape(cs));
  } catch {
    return NextResponse.json({ paid: false }, { status: 404 });
  }
}
