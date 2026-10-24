import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Stripe → us. Signature-verified. Today this only writes a structured log line
// per payment event (Stripe's Dashboard is the system of record); persist these
// to a database once one is chosen.
//
// Local testing:  stripe listen --forward-to localhost:3000/api/stripe/webhook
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

  switch (event.type) {
    case "checkout.session.completed": {
      const s = event.data.object as Stripe.Checkout.Session;
      // Card is "paid" immediately; bank debits stay "unpaid" until they clear.
      record(s.payment_status === "paid" ? "deposit_paid" : "deposit_processing", s);
      break;
    }
    case "checkout.session.async_payment_succeeded":
      record("deposit_paid", event.data.object as Stripe.Checkout.Session);
      break;
    case "checkout.session.async_payment_failed":
      record("deposit_failed", event.data.object as Stripe.Checkout.Session);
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

  return NextResponse.json({ received: true });
}
