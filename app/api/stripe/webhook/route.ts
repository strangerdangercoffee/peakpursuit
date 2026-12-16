import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { recordBooking } from "@/lib/ops/service";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Stripe → us. Signature-verified. Writes a structured log line per payment event and
// puts each paid (or clearing) deposit on the admin schedule as a trek that needs a team.
//
// Local testing:  stripe listen --forward-to localhost:3000/api/stripe/webhook
/** Adds/updates the booking on the admin schedule (idempotent per Checkout Session). */
async function schedule(s: Stripe.Checkout.Session, deposit: "paid" | "processing" | "failed") {
  const m = s.metadata ?? {};
  if (!m.trek_id) return; // not a trek deposit
  await recordBooking({
    sessionId: s.id,
    trekId: m.trek_id,
    trekTitle: m.trek_title ?? m.trek_id,
    startDate: m.start_date ?? "",
    groupSize: Number(m.group_size) || 1,
    clientName: m.contact_name ?? "",
    email: s.customer_details?.email ?? s.customer_email ?? "",
    phone: m.contact_phone ?? "",
    notes: m.special_requests ?? "",
    referralCode: m.referral_code ?? "",
    depositCents: Number(m.deposit_charged_cents) || s.amount_total || 0,
    deposit,
  });
}

function record(event: string, s: Stripe.Checkout.Session) {
  console.info(
    JSON.stringify({
      at: new Date().toISOString(),
      event,
      session: s.id,
      payment_status: s.payment_status,
      amount_total: s.amount_total,
      email: s.customer_details?.email ?? s.customer_email ?? null,
      trek: s.metadata?.trek_id ?? null,
      start_date: s.metadata?.start_date ?? null,
      group_size: s.metadata?.group_size ?? null,
      pay_method: s.metadata?.pay_method ?? null,
    }),
  );
}

export async function POST(req: Request) {
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  const signature = req.headers.get("stripe-signature");
  if (!secret) return NextResponse.json({ error: "Webhook secret not configured" }, { status: 503 });
  if (!signature) return NextResponse.json({ error: "Missing signature" }, { status: 400 });

  // Signature check needs the exact raw body.
  const payload = await req.text();
  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(payload, signature, secret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const s = event.data.object as Stripe.Checkout.Session;
        // Card is "paid" immediately; bank debits stay "unpaid" until they clear.
        const paid = s.payment_status === "paid";
        record(paid ? "deposit_paid" : "deposit_processing", s);
        await schedule(s, paid ? "paid" : "processing");
        break;
      }
      case "checkout.session.async_payment_succeeded":
        record("deposit_paid", event.data.object as Stripe.Checkout.Session);
        await schedule(event.data.object as Stripe.Checkout.Session, "paid");
        break;
      case "checkout.session.async_payment_failed":
        record("deposit_failed", event.data.object as Stripe.Checkout.Session);
        await schedule(event.data.object as Stripe.Checkout.Session, "failed");
        break;
      case "checkout.session.expired":
        record("checkout_expired", event.data.object as Stripe.Checkout.Session);
        break;
      case "charge.dispute.created": {
        const d = event.data.object as Stripe.Dispute;
        console.warn(JSON.stringify({ at: new Date().toISOString(), event: "dispute_opened", dispute: d.id, charge: d.charge, amount: d.amount, reason: d.reason }));
        break;
      }
      default:
        break;
    }
  } catch (err) {
    // Non-2xx → Stripe retries the event later (scheduling is idempotent).
    console.error(`stripe webhook: could not process ${event.type}`, err);
    return NextResponse.json({ error: "Processing failed" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}
