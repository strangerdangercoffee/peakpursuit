import type { Metadata } from "next";
import Link from "next/link";
import { EMAIL } from "@/lib/contact";
import LegalDoc from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "Terms | Peak Pursuit",
  description: "The terms for using the Peak Pursuit website and booking a trek with us.",
};

export default function TermsPage() {
  return (
    <LegalDoc title="Terms" href="/terms">
      <p>
        These terms cover the Peak Pursuit website and treks you book with us. Booking a trek means
        you have read them, along with our <Link href="/cancellation">cancellation policy</Link>.
        We are based in Kathmandu, Nepal. Reach us at{" "}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a> or{" "}
        <a href="tel:+9779851173143">+977 985-1173143</a>.
      </p>

      <h2>Google Maps</h2>
      <p>
        This site displays reviews and ratings from Google Maps. Use of Google Maps features and
        content is subject to the then-current versions of the{" "}
        <a href="https://maps.google.com/help/terms_maps/" target="_blank" rel="noopener noreferrer">
          Google Maps/Google Earth Additional Terms of Service
        </a>{" "}
        and the{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
          Google Privacy Policy
        </a>
        .
      </p>

      <h2>Booking</h2>
      <p>
        Each trek page says what is included and the price in US dollars. A 50% deposit confirms
        your place. The rest is paid in cash at our Kathmandu office when you arrive. Paying the
        deposit by US bank account takes 3% off that deposit. Card payments are the list deposit.
      </p>
      <p>
        Prices are per person for the group size you book. If a trek is marked as an estimate, we
        confirm the figure with you before you pay.
      </p>

      <h2>What we need from you</h2>
      <p>
        Tell us honestly about your experience and your health. Your guide uses that to set the
        pace and to decide if a day should be cut short. Follow their decision on the trail,
        including turning back.
      </p>
      <p>
        Travel insurance with helicopter evacuation cover is required before you trek with us.
        We are not your insurer. Flights, visas, and gear you arrange yourself stay your
        responsibility. Bring the passport and insurance details your trek asks for.
      </p>

      <h2>Changes on the mountain</h2>
      <p>
        Weather, flights, and the condition of the trail can change a plan. Your guide can adjust
        the route, add a rest day, or end the trek early when safety calls for it. If we cancel a
        trek before it starts, we refund what you have paid us. If you cancel, the{" "}
        <Link href="/cancellation">cancellation policy</Link> applies.
      </p>
      <p>
        Trekking in the Himalaya has real risks, including altitude, weather, and remote trails.
        We plan carefully and train our guides in first aid and altitude sickness. We cannot
        promise a particular view, a flight on a particular morning, or that nothing will go wrong.
      </p>

      <h2>The website</h2>
      <p>
        Trek descriptions are written in good faith and updated when we know something has changed.
        Photos and trail conditions still vary by season. Our <Link href="/privacy">privacy policy</Link>{" "}
        explains what we do with information you send us.
      </p>
    </LegalDoc>
  );
}
