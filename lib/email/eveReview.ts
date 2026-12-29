import "server-only";
import type Stripe from "stripe";
import { admin } from "@/lib/supabase/admin";
import { stripe } from "@/lib/stripe/server";
import { sendEmail } from "./send";

// Trustpilot's Automatic Feedback Service: an email to Eveholm's private Trustpilot address makes
// Trustpilot send the buyer their own review invitation for that order (a "Verified" review).
// Every paid order triggers one, whoever the buyer is. The address lives in the database because this repo is public.
// Only name, email and order number are shared, never what was bought.
export function afsEmail(o: { name: string; email: string; ref: string }) {
  const data = JSON.stringify({ recipientName: o.name, recipientEmail: o.email, referenceId: o.ref });
  // Keeps the JSON valid while a name can never close the script tag.
  const safe = data.replace(/</g, "\\u003c");
  return {
    subject: `Eveholm order ${o.ref}`,
    html: `<!doctype html><html><head><script type="application/json+trustpilot">${safe}</script></head><body><p>Eveholm order ${o.ref}</p></body></html>`,
    text: data,
  };
}

export async function sendInvite(o: { name?: string | null; email: string; ref: string }, key: string) {
  const { data, error } = await admin().from("private_settings").select("value").eq("key", "eve_trustpilot_afs").maybeSingle();
  if (error) throw new Error(`settings: ${error.message}`);
  if (!data?.value) return; // switched off
  await sendEmail(data.value, afsEmail({ name: o.name || "Customer", email: o.email, ref: o.ref }), key);
}

// Throws when something is temporarily missing, so the webhook answers with an error and Stripe tries again.
export async function inviteEveReview(pi: Stripe.PaymentIntent) {
  const ref = pi.metadata.order_number ?? "";
  if (!pi.livemode || pi.status !== "succeeded" || !/^EH\d{6}$/.test(ref)) return;
  const cs = (await stripe().checkout.sessions.list({ payment_intent: pi.id, limit: 1 })).data[0];
  const email = (cs?.customer_details?.email ?? pi.metadata.email ?? pi.receipt_email ?? "").trim().toLowerCase();
  if (!email) throw new Error(`no buyer email yet for ${ref}`);
  const name = cs?.collected_information?.shipping_details?.name ?? cs?.customer_details?.name ?? pi.shipping?.name ?? "";
  await sendInvite({ name, email, ref }, `eve-trustpilot-${pi.id}`);
}
