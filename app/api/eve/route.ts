import { NextResponse } from "next/server";
import { createHash } from "crypto";
import { stripe, publishableKey } from "@/lib/stripe/server";
import { admin } from "@/lib/supabase/admin";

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
const COUNTRIES = "AF AX AL DZ AD AO AI AG AR AM AW AC AU AT AZ BS BH BD BB BY BE BZ BJ BM BT BO BA BW BR VG BN BG BF BI KH CM CA CV BQ KY CF TD CL CN CO KM CD CG CK CR CI HR CW CY CZ DK DJ DM DO EC EG SV GQ ER EE SZ ET FK FO FJ FI FR GF PF GA GM GE DE GH GI GR GL GD GP GU GT GG GN GW GY HT HN HK HU IS IN ID IQ IE IM IL IT JM JP JE JO KZ KE KI XK KW KG LA LV LB LS LR LY LI LT LU MO MG MW MY MV ML MT MQ MR MU YT MX MD MC MN ME MS MA MZ MM NA NR NP NL NC NZ NI NE NG NU MK NO OM PK PS PA PG PY PE PH PN PL PT PR QA RE RO RU RW WS SM ST SA SN RS SC SL SG SX SK SI SB SO ZA KR SS ES LK BL SH KN LC MF PM VC SD SR SJ SE CH TW TJ TZ TH TL TG TK TO TT TA TN TR TM TC TV UG UA AE GB US UY UZ VU VA VE VN WF EH YE ZM ZW".split(" ");

type Card = { name?: string; media?: { url?: string; kind?: string } | null };
type Choice = { label: string; add?: string; usd?: number };
type Item = { reserve?: number; builds?: { name: string }[]; usd?: number; options?: { title: string; choices: Choice[] }[] };
type Doc = { shop?: { price?: string; shipCents?: number }; design?: { cards?: Card[] }; products?: Record<string, Item> };

const slugOf = (name: string) => (name.replace(/^eveholm\s+/i, "").trim() || name).toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 30);

// What a model costs in USD cents: its own price or the shop price, then each option that was picked.
// A build reads "Full silicone, Body heating, Voice". Anything unknown is dropped. Same rules as eveholm.com's lib/pricing.ts.
function priced(doc: Doc | null, slug: string, raw: unknown) {
  const p = doc?.products?.[slug];
  const usd = Number(p?.usd) >= 1 ? Math.round(Number(p!.usd) * 100) : 0;
  const shop = Math.round(Number(String(doc?.shop?.price ?? "").replace(/[^0-9.]/g, "")) * 100);
  const parts = typeof raw === "string" ? raw.slice(0, 200).split(", ") : [];
  const names = p?.builds?.map((b) => b.name) ?? [];
  const picks = (p?.options ?? []).flatMap((o) => { const c = o.choices.find((x) => x.add && parts.includes(x.add)); return c ? [c] : []; });
  return {
    own: usd > 0, cents: [usd || shop, ...picks.map((c) => Math.round((c.usd ?? 0) * 100))],
    build: [names.find((n) => parts.includes(n)) ?? names[0] ?? "", ...picks.map((c) => c.add!)].filter(Boolean).join(", "),
  };
}

// Stripe only gets neutral ids: an order number, a SKU and item_id, the eve_items row with the model and options.
const SKU: Record<string, string> = { bonnie: "BN", ruby: "RB", onyx: "OX", pearl: "PL" };
const skuOf = (slug: string) => `EV-${SKU[slug] ?? slug.replace(/[^a-z0-9]/g, "").slice(0, 2).toUpperCase()}-01`;

async function saveItem(ref: string, model: string, build: string): Promise<string> {
  const { data, error } = await admin().from("eve_items").insert({ order_number: ref, model, build }).select("id").single();
  if (error) throw new Error(`eve item: ${error.message}`);
  return data.id as string;
}

// Puts the model and options back on the metadata in memory. Older payments still carry them in Stripe.
async function withItem<T extends { metadata: Record<string, string> | null }>(x: T): Promise<T> {
  const id = x.metadata?.item_id;
  if (!x.metadata || !id) return x;
  const { data, error } = await admin().from("eve_items").select("model,build").eq("id", id).single();
  if (error) throw new Error(`eve item: ${error.message}`);
  x.metadata.model = data.model;
  x.metadata.build = data.build;
  return x;
}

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
// The model and each option are rounded on their own, so the prices on the page always add up to the total.
async function localize(country: unknown, parts: number[], ship: number) {
  const usd = parts.reduce((a, b) => a + b, 0);
  const cc = typeof country === "string" ? country.toUpperCase() : "";
  const cur = LOCAL[cc];
  const rate = cur ? (await rates())?.[cur.toUpperCase()] : undefined;
  if (!cur || !rate || !(rate > 0)) return { currency: "usd", amount: usd, ship, country: cc, klarna: false, rate: 1 };
  const step = STEP[cur] * 100;
  const amount = parts.reduce((a, c) => a + Math.floor((c * rate) / step) * step, 0);
  const unit = ship * rate >= step * 10 ? step : 100;
  const shipL = ship ? Math.floor((ship * rate) / unit) * unit : 0;
  return { currency: cur, amount, ship: shipL, country: cc, klarna: KLARNA.has(cc), rate };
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

// A private code that sets the whole order to a fixed USD price, delivery included, for testing real payments.
// Only its hash is stored, with an end date and a limit on paid uses. Returns the price in cents, or null.
async function codePrice(code: unknown): Promise<number | null> {
  if (typeof code !== "string" || code.length < 12 || code.length > 80) return null;
  const { data } = await admin().from("private_settings").select("value").eq("key", "eve_code").maybeSingle();
  if (!data?.value) return null;
  const c = JSON.parse(data.value) as { sha256: string; cents: number; max: number; until: string };
  if (createHash("sha256").update(code).digest("hex") !== c.sha256 || !(c.cents >= 100) || !(Date.now() < Date.parse(c.until))) return null;
  const used = await stripe().paymentIntents.search({ query: "metadata['product']:'eveholm' AND metadata['code']:'yes' AND status:'succeeded'", limit: 100 });
  return used.data.length < c.max ? c.cents : null;
}

// Reservations: a small payment that holds a model at today's price for as long as the buyer needs. The locked total
// is kept on that payment, and "balance" checkouts charge exactly what is left of it. The payment's own id is the
// link to pay the rest; whoever has it can only pay for that order.
async function openReservation(id: unknown): Promise<PI | null> {
  if (typeof id !== "string" || !/^pi_[A-Za-z0-9]{10,60}$/.test(id)) return null;
  const pi = await stripe().paymentIntents.retrieve(id, { expand: ["latest_charge"] }).catch(() => null);
  if (!pi || pi.metadata.product !== "eveholm" || pi.metadata.reserve !== "yes" || pi.status !== "succeeded" || pi.metadata.settled) return null;
  const ch = pi.latest_charge && typeof pi.latest_charge === "object" ? pi.latest_charge : null;
  if (!ch || ch.amount_refunded > 0 || ch.disputed) return null;
  const done = await stripe().paymentIntents.search({ query: `metadata['balance_for']:'${pi.id}' AND status:'succeeded'`, limit: 1 });
  if (done.data.length) return null;
  // A lower total given after the reservation was made, in cents by payment id. It only ever goes down, and if it
  // can't be read the checkout stops instead of charging the old total.
  const { data, error } = await admin().from("private_settings").select("value").eq("key", "eve_price_locks").maybeSingle();
  if (error) throw new Error("price locks");
  const lock = data?.value ? Number((JSON.parse(data.value) as Record<string, number>)[pi.id]) : NaN;
  if (Number.isInteger(lock) && lock > pi.amount && lock < Number(pi.metadata.full)) pi.metadata.full = String(lock);
  return withItem(pi);
}

type PI = import("stripe").Stripe.PaymentIntent;
const SECRET = /^(pi_[A-Za-z0-9]{10,60})_secret_[A-Za-z0-9]{10,80}$/;
const creatorOf = (v: unknown) => (typeof v === "string" && /^[A-Z0-9]{3,20}$/.test(v) ? v : null);
const cents = (v: string | undefined) => (v !== undefined && /^\d+$/.test(v) ? Number(v) : null);

// The payment behind a client secret, only for whoever holds the whole secret.
async function bySecret(secret: unknown, expand: string[] = []): Promise<PI | null> {
  const id = typeof secret === "string" ? SECRET.exec(secret)?.[1] : undefined;
  if (!id) return null;
  const pi = await stripe().paymentIntents.retrieve(id, { expand });
  return pi.client_secret === secret && pi.metadata.product === "eveholm" ? withItem(pi) : null;
}

const intentView = (pi: PI) => ({
  secret: pi.client_secret, status: pi.status, currency: pi.currency, total: pi.amount,
  price: cents(pi.metadata.price) ?? pi.amount, sea: cents(pi.metadata.ship_sea), air: cents(pi.metadata.ship_air),
  delivery: pi.metadata.delivery === "air" ? "air" : "sea",
  reserve: pi.metadata.reserve === "yes", full: cents(pi.metadata.full), deposit: cents(pi.metadata.deposit), build: pi.metadata.build,
});

// New options on a reserved model: the locked total stays, and only the difference between the options is added or taken off.
async function rebuild(pi: PI, raw: unknown) {
  const held = await openReservation(pi.metadata.balance_for);
  const doc = held ? await loadEve() : null;
  if (!held || !doc?.products?.[held.metadata.model]) return null;
  const at = held.currency === "usd" ? "US" : held.metadata.country;
  const was = priced(doc, held.metadata.model, held.metadata.build), now = priced(doc, held.metadata.model, raw);
  const [a, b] = await Promise.all([localize(at, was.cents, 0), localize(at, now.cents, 0)]);
  const full = Number(held.metadata.full) + b.amount - a.amount, price = full - held.amount;
  if (a.currency !== held.currency || b.currency !== held.currency || !(price >= 100)) return null;
  const item = await saveItem(held.metadata.order_number, held.metadata.model, now.build);
  // Empty values take the old descriptive fields off a checkout opened before item_id existed.
  return { price, meta: { item_id: item, sku: skuOf(held.metadata.model), model: "", build: "", full: String(full), price: String(price), usd_price: String(now.cents.reduce((x, y) => x + y, 0) / 100) } };
}

// Reads an open checkout, or changes its delivery, email and (for a reservation) options. Amounts come from the payment itself.
async function updateIntent(secret: unknown, delivery: unknown, email: unknown, creator: unknown, build: unknown) {
  const pi = await bySecret(secret);
  if (!pi) return NextResponse.json({ error: "This checkout has expired." }, { status: 400 });
  const way = delivery === "air" || delivery === "sea" ? delivery : null;
  const mail = typeof email === "string" && /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim()) ? email.trim().toLowerCase().slice(0, 254) : null;
  // "" takes the creator code off again. Eveholm's database checks that a code is real when it saves the order.
  const by = creator === "" ? "" : creatorOf(creator);
  if (!way && !mail && by === null && typeof build !== "string") return NextResponse.json(intentView(pi));
  if (pi.status !== "requires_payment_method" && pi.status !== "requires_confirmation") return NextResponse.json({ error: "This checkout has already been used." }, { status: 400 });
  const opts = typeof build === "string" ? await rebuild(pi, build) : null;
  if (typeof build === "string" && !opts) return NextResponse.json({ error: "We couldn't change the options." }, { status: 400 });
  const to = way ?? pi.metadata.delivery, moved = !!way || !!opts;
  const price = opts?.price ?? cents(pi.metadata.price);
  const ship = moved ? cents(to === "air" ? pi.metadata.ship_air : pi.metadata.ship_sea) : null;
  if (moved && (price === null || ship === null)) return NextResponse.json({ error: "That delivery option isn't available." }, { status: 400 });
  const next = await stripe().paymentIntents.update(pi.id, {
    ...(moved ? { amount: price! + ship! } : {}),
    metadata: { ...opts?.meta, ...(way ? { delivery: way } : {}), ...(mail ? { email: mail } : {}), ...(by !== null ? { creator: by } : {}) },
  });
  return NextResponse.json(intentView(await withItem(next)));
}

export async function POST(req: Request) {
  try {
    const body = (await req.json().catch(() => ({}))) as { slug?: unknown; build?: unknown; adult?: unknown; country?: unknown; plan?: unknown; delivery?: unknown; page?: unknown; secret?: unknown; email?: unknown; code?: unknown; reserve?: unknown; reserved?: unknown; creator?: unknown };
    if (body.secret !== undefined) return await updateIntent(body.secret, body.delivery, body.email, body.creator, body.build);
    if (body.adult !== true) return NextResponse.json({ error: "Please confirm you are 18 or older." }, { status: 400 });
    const doc = await loadEve();
    // Paying the rest of a reservation: the model, build and total are the ones that were held.
    const held = body.reserved !== undefined ? await openReservation(body.reserved) : null;
    if (body.reserved !== undefined && !held) return NextResponse.json({ error: "This reservation is already paid or no longer open. Email hello@eveholm.com and we'll help." }, { status: 400 });
    if (held) { body.slug = held.metadata.model; body.build = held.metadata.build; body.country = held.currency === "usd" ? "US" : held.metadata.country; body.code = undefined; body.reserve = undefined; }
    const card = doc?.design?.cards?.find((c) => c.name && slugOf(c.name) === body.slug);
    const item = priced(doc, String(body.slug), body.build);
    const amount = item.cents.reduce((a, b) => a + b, 0);
    if (!card?.name || !(item.cents[0] >= 100)) return NextResponse.json({ error: "This model is not available." }, { status: 400 });
    const name = card.name;
    const slug = slugOf(name);
    const build = held ? held.metadata.build : item.build;
    const holdUsd = body.reserve === true ? Math.round(Number(doc?.products?.[slug]?.reserve ?? 0) * 100) : 0;
    if (body.reserve === true && !(holdUsd >= 1000 && holdUsd < amount)) return NextResponse.json({ error: "Reservations aren't open for this model." }, { status: 400 });
    const about = [item.own ? "" : "Series 1", build].filter(Boolean).join(", ") || name;
    // A code that doesn't work is refused, so nobody pays the full price by mistake.
    const coded = body.code ? await codePrice(body.code) : null;
    if (body.code && !coded) return NextResponse.json({ error: "This code isn't valid any more." }, { status: 400 });
    const sc = Number(doc?.shop?.shipCents);
    const ship = Number.isInteger(sc) && sc >= 0 && sc < 100000 ? sc : 0;
    const ref = held ? held.metadata.order_number : "EH" + Math.floor(100000 + Math.random() * 900000);
    const air = body.delivery === "air" && !holdUsd;
    const flat = coded ? { currency: "usd", amount: coded, ship: 0, country: "", klarna: false, rate: 1 } : null;
    const whole = flat ?? await localize(body.country, item.cents, air ? AIR : ship);
    const hold = holdUsd ? await localize(body.country, [holdUsd], 0) : null;
    if (hold && hold.currency !== whole.currency) throw new Error("reservation currency");
    // The rest is charged in the currency the reservation was made in, at the total that was locked then.
    const left = held ? Number(held.metadata.full) - held.amount : 0;
    if (held && (whole.currency !== held.currency || !(left >= 100))) throw new Error("balance currency");
    const loc = hold ?? (held ? { ...whole, amount: left } : whole);
    const by = held ? creatorOf(held.metadata.creator) : creatorOf(body.creator);
    const meta = { product: "eveholm", ...(by ? { creator: by } : {}), order_number: ref, sku: skuOf(slug), item_id: await saveItem(ref, slug, build), delivery: air ? "air" : "sea", usd_price: String((coded ?? amount) / 100), ...(coded ? { code: "yes" } : {}),
      ...(hold ? { reserve: "yes", full: String(whole.amount), country: whole.country } : {}),
      ...(held ? { balance_for: held.id, deposit: String(held.amount), full: held.metadata.full } : {}) };
    // "Payment plan" opens Klarna only; it needs a country where Klarna works in the local currency.
    const eu = String(body.country).toUpperCase() === "EU" && loc.currency === "eur";
    const klarnaOnly = body.plan === true && !hold && !held && (loc.klarna || eu);
    const what = hold ? `Reservation for ${name}` : held ? `${name}, rest of reservation` : name;
    const open = (klarna: boolean) => stripe().checkout.sessions.create({
      mode: "payment",
      // Charge exactly the currency shown on eveholm.com; no second conversion on Stripe's page.
      adaptive_pricing: { enabled: false },
      ...(klarna ? { allowed_payment_method_types: ["klarna" as const] } : { excluded_payment_method_types: ["paypal" as const, "amazon_pay" as const, ...(hold ? ["klarna" as const] : [])] }),
      line_items: [{ quantity: 1, price_data: { currency: loc.currency, unit_amount: loc.amount, product_data: { name: what, description: about } } }],
      ...(hold ? {} : {
        shipping_address_collection: { allowed_countries: COUNTRIES },
        shipping_options: [{ shipping_rate_data: { type: "fixed_amount" as const, display_name: air ? AIR_NAME : SEA_NAME, fixed_amount: { amount: loc.ship, currency: loc.currency } } }],
        phone_number_collection: { enabled: true },
      }),
      custom_text: { submit: { message: hold ? "By paying you confirm you are 18 or older. This comes off the total and is refundable until you pay the rest." : "By paying you confirm you are 18 or older. Ships in one plain, unmarked box." } },
      metadata: meta,
      payment_intent_data: { metadata: meta, description: `Order ${ref}` },
      branding_settings: { display_name: "EVEHOLM", background_color: "#ffffff", button_color: "#111111", border_style: "rounded" },
      success_url: `${EVE}/shop/thanks?s={CHECKOUT_SESSION_ID}`,
      cancel_url: `${EVE}/shop/${slug}`,
    });
    // page: the checkout on eveholm.com itself. The payment is created as soon as checkout opens, so a shopper
    // who leaves shows as Incomplete in Stripe. Anything wrong falls through to Stripe's hosted page.
    if (body.page === true) {
      try {
        const other = flat ?? await localize(body.country, item.cents, air ? ship : AIR);
        const same = other.currency === loc.currency;
        const pk = publishableKey();
        // Both delivery prices are kept on the payment, so changing delivery never takes a price from the browser.
        const costs: Record<string, string> = hold ? { price: String(loc.amount) } : { price: String(loc.amount), [air ? "ship_air" : "ship_sea"]: String(loc.ship), ...(same ? { [air ? "ship_sea" : "ship_air"]: String(other.ship) } : {}) };
        if (pk) {
          const pi = await stripe().paymentIntents.create({
            amount: loc.amount + loc.ship,
            currency: loc.currency,
            ...(klarnaOnly ? { allowed_payment_method_types: ["klarna" as const] } : { automatic_payment_methods: { enabled: true }, excluded_payment_method_types: ["paypal" as const, "amazon_pay" as const, ...(hold ? ["klarna" as const] : [])] }),
            description: `Order ${ref}`,
            metadata: { ...meta, ...costs },
          });
          return NextResponse.json({ ...intentView(pi), build, pk });
        }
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

// Order lookup for Eveholm: by checkout session id or payment secret (thank-you page), or by order number + email (order tracking).
// Returns the buyer's own order details only to someone who already holds that id or both ref and email.
type Ship = { name?: string | null; address?: Record<string, string | null> | null } | null;
// A reservation says what the locked total is. The payment for the rest reports the whole order, reservation included.
function held(m: Record<string, string> | null, id: string | undefined, amount: number) {
  if (m?.reserve === "yes") return { reserved: true, sid: id ?? null, full: Number(m.full) / 100 };
  if (m?.balance_for) return { balance: true, amount: (amount + Number(m.deposit)) / 100, full: Number(m.full) / 100 };
  return {};
}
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
    creator: cs.metadata?.creator || null,
    build: cs.metadata?.build ?? null,
    delivery: chosen === AIR_NAME ? "air" : chosen === SEA_NAME ? "sea" : cs.metadata?.delivery ?? null,
    name: sh?.name ?? cs.customer_details?.name ?? null,
    phone: cs.customer_details?.phone ?? null,
    address: sh?.address ?? null,
    amount: (cs.amount_total ?? 0) / 100,
    currency: cs.currency ?? "usd",
    created: new Date(cs.created * 1000).toISOString(),
    ...held(cs.metadata, typeof cs.payment_intent === "string" ? cs.payment_intent : cs.payment_intent?.id, cs.amount_total ?? 0),
  };
}

// The same order details for a payment made on eveholm.com's own checkout.
function shapeIntent(pi: PI) {
  const ch = pi.latest_charge && typeof pi.latest_charge === "object" ? pi.latest_charge : null;
  return {
    paid: pi.status === "succeeded",
    open: pi.status.startsWith("requires_"),
    ref: pi.metadata.order_number ?? null,
    email: pi.metadata.email ?? ch?.billing_details?.email ?? null,
    model: pi.metadata.model ?? null,
    creator: pi.metadata.creator || null,
    build: pi.metadata.build ?? null,
    delivery: pi.metadata.delivery ?? null,
    name: pi.shipping?.name ?? ch?.billing_details?.name ?? null,
    phone: pi.shipping?.phone ?? ch?.billing_details?.phone ?? null,
    address: pi.shipping?.address ?? null,
    amount: pi.amount / 100,
    currency: pi.currency,
    created: new Date(pi.created * 1000).toISOString(),
    ...held(pi.metadata, pi.id, pi.amount),
  };
}

export async function GET(req: Request) {
  const q = new URL(req.url).searchParams;
  const s = q.get("s") ?? "";
  try {
    if (q.has("quote")) {
      // Local price for the product page: currency, amount in minor units, and whether Klarna applies.
      const doc = await loadEve();
      const usd = priced(doc, q.get("model") ?? "", q.get("build") ?? "").cents;
      if (!(usd[0] >= 100)) return NextResponse.json({ currency: "usd", amount: 0, klarna: false });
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
      return NextResponse.json({ currency: loc.currency, amount: loc.amount, air: loc.ship, rate: loc.rate, country: loc.country, klarna: loc.klarna, pk, monthly: month.text, month: month.amount, home }, { headers: { "Cache-Control": "public, s-maxage=3600" } });
    }
    if (q.has("reserved")) {
      // What the "pay the rest" link is for. No buyer details.
      const pi = await openReservation(q.get("reserved"));
      return pi ? NextResponse.json({ model: pi.metadata.model, build: pi.metadata.build, country: pi.currency === "usd" ? "US" : pi.metadata.country, currency: pi.currency, left: Number(pi.metadata.full) - pi.amount }) : NextResponse.json({ model: null }, { status: 404 });
    }
    if (SECRET.test(s)) {
      const pi = await bySecret(s, ["latest_charge"]);
      return pi ? NextResponse.json(shapeIntent(pi)) : NextResponse.json({ paid: false }, { status: 404 });
    }
    if (s) {
      if (!/^cs_(live|test)_[A-Za-z0-9]{10,200}$/.test(s)) return NextResponse.json({ paid: false }, { status: 400 });
      const cs = await stripe().checkout.sessions.retrieve(s, { expand: ["shipping_cost.shipping_rate"] });
      if (cs.metadata?.product !== "eveholm") return NextResponse.json({ paid: false }, { status: 404 });
      return NextResponse.json(shape(await withItem(cs)));
    }
    const ref = (q.get("ref") ?? "").toUpperCase();
    const email = (q.get("email") ?? "").trim().toLowerCase();
    if (!/^EH\d{6}$/.test(ref) || !email.includes("@")) return NextResponse.json({ paid: false }, { status: 400 });
    const found = await stripe().paymentIntents.search({ query: `metadata['order_number']:'${ref}' AND metadata['product']:'eveholm'`, limit: 10, expand: ["data.latest_charge"] });
    // A reserved order has two payments: once the rest is paid, that one is the order.
    const paid = found.data.filter((x) => x.status === "succeeded");
    const pi = paid.find((x) => x.metadata.reserve !== "yes") ?? paid[0] ?? found.data[0];
    if (!pi) return NextResponse.json({ paid: false }, { status: 404 });
    const cs = (await stripe().checkout.sessions.list({ payment_intent: pi.id, limit: 1, expand: ["data.shipping_cost.shipping_rate"] })).data[0];
    if (!cs) {
      const o = shapeIntent(await withItem(pi));
      return o.paid && (o.email ?? "").toLowerCase() === email ? NextResponse.json(o) : NextResponse.json({ paid: false }, { status: 404 });
    }
    if ((cs.customer_details?.email ?? "").toLowerCase() !== email) return NextResponse.json({ paid: false }, { status: 404 });
    return NextResponse.json(shape(await withItem(cs)));
  } catch {
    return NextResponse.json({ paid: false }, { status: 404 });
  }
}
