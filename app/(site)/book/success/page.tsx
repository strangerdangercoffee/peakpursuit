import "../book.css";
import Link from "next/link";
import Icon from "@/components/Icon";
import type Stripe from "stripe";
import { formatUsd } from "@/lib/pricing";
import { getStripe, stripeConfigured } from "@/lib/stripe";

export const dynamic = "force-dynamic";

type Outcome = { state: "paid" | "processing" | "unknown"; session: Stripe.Checkout.Session | null };

async function lookup(sessionId: string | undefined): Promise<Outcome> {
  if (!sessionId || !stripeConfigured()) return { state: "unknown", session: null };
  try {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.payment_status === "paid") return { state: "paid", session };
    // Bank debits complete the Checkout but take days to clear.
    if (session.status === "complete") return { state: "processing", session };
    return { state: "unknown", session };
  } catch {
    return { state: "unknown", session: null };
  }
}

export default async function BookingSuccess({ searchParams }: { searchParams: Promise<{ session_id?: string }> }) {
  const { state, session } = await lookup((await searchParams).session_id);
  const m = session?.metadata ?? {};
  const charged = Number(m.deposit_charged_cents);
  const balance = Number(m.balance_on_arrival_cents);

  const heading =
    state === "paid" ? "Booking Confirmed!" : state === "processing" ? "Deposit Received — Bank Payment Processing" : "Thanks — We're Checking Your Booking";
  const lead =
    state === "paid"
      ? "Namaste! Your deposit is paid and your trek is confirmed. We'll email you over the next few days to go over the details of your trek."
      : state === "processing"
        ? "Your bank payment is on its way and usually clears within a few business days. We'll confirm your booking as soon as it does."
        : "We couldn't confirm your payment status just now. If you completed payment, you don't need to do anything — contact us if you haven't heard from us in a few days.";

  return (
    <div className="booking-page">
      <div className="success-screen">
        <div className="success-icon"><Icon name="mountain" size="2.5rem" /></div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2rem", color: "var(--navy)", marginBottom: "0.75rem" }}>{heading}</h1>
        <p style={{ color: "var(--stone)", fontSize: "1.05rem", lineHeight: 1.7, maxWidth: "480px", margin: "0 auto 2rem" }}>{lead}</p>

        {session && state !== "unknown" && (
          <div className="info-box info-box-green" style={{ textAlign: "left", maxWidth: "480px", margin: "0 auto 2rem" }}>
            <div className="info-box-title"><Icon name="receipt" /> Your Booking</div>
            {m.trek_title}
            <br />
            Departs {m.start_date} · {m.group_size} {m.group_size === "1" ? "trekker" : "trekkers"}
            <br />
            {Number.isFinite(charged) && <>Deposit {state === "paid" ? "paid" : "pending"}: {formatUsd(charged)}<br /></>}
            {Number.isFinite(balance) && balance > 0 && <>Balance of {formatUsd(balance)} is paid in cash at our Kathmandu office on arrival.</>}
          </div>
        )}

        <div className="info-box info-box-green" style={{ textAlign: "left", maxWidth: "480px", margin: "0 auto 2rem" }}>
          <div className="info-box-title"><Icon name="mail" /> What Happens Next</div>
          1. Booking confirmation email sent immediately<br />
          2. Guide assignment email within 48 hours (with guide photo &amp; bio)<br />
          3. Pre-trek preparation email 2 weeks before departure<br />
          4. Final logistics email 1 week before departure
        </div>
        <Link href="/prepare" className="btn btn-primary btn-lg" style={{ marginRight: "1rem" }}>Read Preparation Guide</Link>
        <Link href="/" className="btn btn-dark btn-lg">Back to Home</Link>
      </div>
    </div>
  );
}
