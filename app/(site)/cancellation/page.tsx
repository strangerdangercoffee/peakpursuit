import type { Metadata } from "next";
import Link from "next/link";
import { WHATSAPP_URL } from "@/lib/contact";
import LegalDoc from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "Cancellation | Peak Pursuit",
  description: "How to cancel a Peak Pursuit trek, and when the deposit is refunded.",
};

export default function CancellationPage() {
  return (
    <LegalDoc title="Cancellation" href="/cancellation">
      <p>
        A 50% deposit confirms your booking. The rest is paid in cash when you arrive in Kathmandu,
        so if you cancel before you arrive, the only money we are holding is the deposit.
      </p>

      <h2>How to cancel</h2>
      <p>
        Email <a href="mailto:namaste@peakpursuit.com">namaste@peakpursuit.com</a> or message us on{" "}
        <a href={WHATSAPP_URL} target="_blank" rel="noopener noreferrer">WhatsApp</a>. Tell us the
        trek and the start date. The day we receive the message is the cancellation date. Days are
        counted back from the morning the trek starts.
      </p>

      <h2>What we refund</h2>
      <p>The refund is of the deposit you have paid:</p>
      <ul>
        <li>90 days or more before the start: a full refund</li>
        <li>60 to 89 days before the start: half of the deposit</li>
        <li>Fewer than 60 days before the start: the deposit is not refunded</li>
      </ul>
      <p>
        That is the same schedule shown when you pay. A bank-transfer deposit is 3% less than the
        card deposit, and the refund is of the amount you actually paid.
      </p>
      <p>
        We send the refund back through Stripe, to the card or bank account you used. It can take
        several business days to appear.
      </p>

      <h2>If we cancel</h2>
      <p>
        If we cancel the trek before it starts, we refund the deposit in full. Once you are on the
        trail, your guide can shorten or stop the trek for safety, weather, or altitude. That is
        not a cancellation of the booking, and days already walked are not refunded. Extra nights
        or flights caused by weather are for you and your insurer, which is why helicopter
        evacuation cover is required. See the <Link href="/terms">terms</Link> and the{" "}
        <Link href="/prepare">preparation guide</Link>.
      </p>

      <h2>Moving the date</h2>
      <p>
        If you want a different start date, write to us before you cancel. When we can move the
        group, we keep the deposit on the new dates. When we cannot, the schedule above applies.
      </p>
    </LegalDoc>
  );
}
