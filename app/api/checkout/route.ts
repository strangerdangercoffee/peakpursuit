import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getTrek } from "@/lib/treks";
import { MAX_GROUP_SIZE, MIN_GROUP_SIZE, formatUsd, isPayMethod, quote, DEPOSIT_RATE } from "@/lib/pricing";
import { getStripe, siteUrl, stripeConfigured } from "@/lib/stripe";
import { addonsPerPerson } from "@/data/addons";
import { matchPartnerCode, normalizeCode } from "@/lib/referral";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const text = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");
const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });

// Creates a Stripe Checkout Session for the online deposit and returns its URL.
// The amount is always computed here from the trek catalogue — never taken from
// the browser.
export async function POST(req: Request) {
  if (!stripeConfigured()) {
    return fail("Online payments aren't set up yet. Please contact us to complete your booking.", 503);
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return fail("Invalid request.");
  }

  const trek = typeof body.trekId === "string" ? getTrek(body.trekId) : null;
  if (!trek) return fail("Unknown trek.");
  if (!trek.price) return fail("This trek is quoted individually — please contact us.");

  const groupSize = Number(body.groupSize);
  if (!Number.isInteger(groupSize) || groupSize < MIN_GROUP_SIZE || groupSize > MAX_GROUP_SIZE) {
    return fail(`Group size must be between ${MIN_GROUP_SIZE} and ${MAX_GROUP_SIZE}.`);
  }

  const startDate = text(body.startDate, 10);
  const today = new Date().toISOString().slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || Number.isNaN(Date.parse(startDate)) || startDate < today) {
    return fail("Please choose a valid start date.");
  }

  if (!isPayMethod(body.method)) return fail("Choose card or bank payment.");
  const method = body.method;
  const privateGuide = body.privateGuide === true;
  // Upgrades: only ids offered for this trek count; prices come from data/addons.ts.
  const requested = Array.isArray(body.addons) ? body.addons.filter((a): a is string => typeof a === "string").slice(0, 10) : [];
  const addons = addonsPerPerson(trek, requested);
  const addonsPP = addons.reduce((n, a) => n + a.perPerson, 0);

  const c = (typeof body.contact === "object" && body.contact ? body.contact : {}) as Record<string, unknown>;
  const firstName = text(c.firstName, 80);
  const lastName = text(c.lastName, 80);
  const email = text(c.email, 200);
  if (!firstName || !lastName) return fail("Please enter your name.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return fail("Please enter a valid email address.");

  // An optional referral code marks this as the Nepali partner's own client (10% commission).
  const rawRef = normalizeCode(body.referralCode);
  const referral = matchPartnerCode(rawRef);
  if (rawRef && !referral) return fail("That referral code isn't valid. Check it, or clear the field to continue without one.");

  const q = quote({ pricePerPerson: trek.price, groupSize, privateGuide, method, addonsPerPerson: addonsPP });

  // Stripe metadata: strings only, ≤500 chars each. Deliberately leaves out the
  // medical-conditions field — health details shouldn't sit in the payment dashboard.
  const metadata: Record<string, string> = {
    trek_id: trek.id,
    trek_title: trek.title,
    start_date: startDate,
    group_size: String(groupSize),
    private_guide: String(privateGuide),
    upgrades: addons.map((a) => `${a.name} ($${a.perPerson}pp)`).join(", ").slice(0, 450) || "none",
    pay_method: method,
    total_cents: String(q.totalCents),
    deposit_list_cents: String(q.depositListCents),
    deposit_charged_cents: String(q.depositDueCents),
    balance_on_arrival_cents: String(q.balanceCents),
    price_is_estimate: String(trek.priceIsEstimate),
    operator: trek.operator,
    contact_name: `${firstName} ${lastName}`,
    contact_phone: text(c.phone, 40),
    nationality: text(c.nationality, 80),
    experience: text(c.experience, 120),
    insurance: text(c.insurance, 200),
    special_requests: text(c.specialRequests, 450),
    // Commission tagging, visible on the payment in the Stripe dashboard: 20% on clients we
    // find, 10% on the partner's own clients (a valid referral code).
    client_source: referral ? "partner" : "ours",
    commission_rate_pct: referral ? "10" : "20",
    ...(referral ? { referral_code: referral } : {}),
  };

  const label = `${Math.round(DEPOSIT_RATE * 100)}% deposit of ${formatUsd(q.totalCents)}`;
  const base = siteUrl(req);

  const params: Stripe.Checkout.SessionCreateParams = {
    mode: "payment",
    // Restrict this session to the chosen method (card includes Apple Pay / Google Pay).
    allowed_payment_method_types: method === "bank" ? ["us_bank_account"] : ["card"],
    ...(method === "bank"
      ? { payment_method_options: { us_bank_account: { financial_connections: { permissions: ["payment_method"] } } } }
      : {}),
    customer_email: email,
    line_items: [
      {
        quantity: 1,
        price_data: {
          currency: "usd",
          unit_amount: q.depositDueCents,
          product_data: {
            name: `Trek deposit — ${trek.title}`,
            description: `${groupSize} ${groupSize === 1 ? "trekker" : "trekkers"} · departs ${startDate} · ${label}`,
          },
        },
      },
    ],
    payment_intent_data: {
      description: `Peak Pursuit deposit · ${trek.title} · ${startDate} · ${groupSize} pax`,
      metadata,
    },
    metadata,
    success_url: `${base}/book/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${base}/book?trek=${encodeURIComponent(trek.id)}&resume=1`,
  };

  try {
    const session = await getStripe().checkout.sessions.create(params);
    if (!session.url) throw new Error("Stripe returned no checkout URL");
    return NextResponse.json({ url: session.url });
  } catch (err) {
    console.error("checkout: could not create Stripe session", err);
    return fail("We couldn't start checkout. Please try again, or contact us to book.", 502);
  }
}
