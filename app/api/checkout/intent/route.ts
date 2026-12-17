import { NextResponse } from "next/server";
import { stripe, publishableKey } from "@/lib/stripe/server";
import { ensureStripeSetup } from "@/lib/stripe/setup";
import { asShip, priceFor } from "@/lib/pricing";
import { asCur } from "@/lib/currency";
import { encodeItems, itemsLabel, type CartItems } from "@/lib/cart";
import { admin } from "@/lib/supabase/admin";
import { activeAffiliate, referralFor } from "@/lib/affiliateServer";

const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

async function welcomeEligible(email: string | undefined) {
  if (!email || !EMAIL.test(email)) return false;
  try {
    const { data } = await admin().rpc("welcome_discount_eligible", { p_email: email });
    return data === true;
  } catch {
    return false;
  }
}

async function promoPercent(code: string | undefined) {
  if (!code || !/^[A-Z0-9-]{3,40}$/.test(code)) return 0;
  try {
    const { data } = await admin().rpc("check_promo", { p_code: code });
    return typeof data === "number" ? data : 0;
  } catch {
    return 0;
  }
}

const orderNumber = () => "IF" + Math.floor(100000 + Math.random() * 900000);

// POST { items | qty, email?, id?, promo?, shipping? } -> creates or updates the PaymentIntent. Price is always set here.
export async function POST(req: Request) {
  try {
    void ensureStripeSetup();
    if (!publishableKey()) return NextResponse.json({ hosted: true });
    const body = (await req.json().catch(() => ({}))) as { items?: CartItems; qty?: number; email?: string; id?: string; promo?: string; currency?: string; shipping?: string; share?: boolean };
    const cur = asCur(body.currency);
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase().slice(0, 254) : undefined;
    const promo = typeof body.promo === "string" ? body.promo.trim().toUpperCase().slice(0, 40) : "";
    const [welcome, pct, linkRef] = await Promise.all([welcomeEligible(email), promoPercent(promo), referralFor(req, email)]);
    // A partner code typed in the code box: free shipping, and the partner gets the sale. Not on your own code.
    const partnerAff = promo && !pct ? await activeAffiliate(promo) : null;
    const ownCode = !!partnerAff && !!email && partnerAff.email === email;
    const partner = partnerAff && !ownCode ? partnerAff.code : null;
    const ref = partner ?? linkRef;
    // Shared the site with a friend at checkout: free standard shipping (no partner, no commission)
    const shared = body.share === true;
    const p = priceFor(body.items ?? { "fly-thread": Number(body.qty) || 1 }, welcome, pct, cur, !!ref || shared, asShip(body.shipping));
    const usedPromo = p.discountKind === "promo" ? promo : "";
    const metadata = { qty: String(p.qty), items: encodeItems(p.items), welcome: p.discountKind === "welcome" ? "1" : "0", promo: usedPromo, ref: ref ?? "", ship: p.shippingMethod, ship_amt: String(p.shipping), share: shared && !ref ? "1" : "0", product: "itflew" };
    const description = itemsLabel(p.items);

    let intent;
    if (body.id && /^pi_[A-Za-z0-9]+$/.test(body.id)) {
      const current = await stripe().paymentIntents.retrieve(body.id);
      if (current.status !== "requires_payment_method" && current.status !== "requires_confirmation") {
        return NextResponse.json({ error: "This checkout has already been used." }, { status: 409 });
      }
      intent = await stripe().paymentIntents.update(body.id, {
        amount: p.total,
        currency: cur.toLowerCase(),
        receipt_email: email && EMAIL.test(email) ? email : undefined,
        description,
        metadata: { ...current.metadata, ...metadata },
      });
    } else {
      intent = await stripe().paymentIntents.create({
        amount: p.total,
        currency: cur.toLowerCase(),
        automatic_payment_methods: { enabled: true },
        excluded_payment_method_types: ["paypal", "amazon_pay"],
        receipt_email: email && EMAIL.test(email) ? email : undefined,
        description,
        statement_descriptor_suffix: "ITFLEW",
        metadata: { ...metadata, order_number: orderNumber() },
      });
    }

    return NextResponse.json({
      id: intent.id,
      clientSecret: intent.client_secret,
      publishableKey: publishableKey(),
      orderNumber: intent.metadata.order_number,
      ...p,
      welcome: p.discountKind === "welcome",
      promo: usedPromo || null,
      partner,
      share: shared && !ref,
      promoError: ownCode ? "You can't use your own partner code." : promo && !pct && !partner ? "That code isn't valid or has already been used." : null,
    });
  } catch (e) {
    if (e instanceof Error && e.message === "SOLD_OUT") return NextResponse.json({ error: "Sorry, that's sold out right now. We're restocking soon." }, { status: 409 });
    console.error("checkout intent", e);
    return NextResponse.json({ error: "Checkout is unavailable right now." }, { status: 500 });
  }
}
