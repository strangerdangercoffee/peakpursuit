import type { Metadata } from "next";
import { EMAIL } from "@/lib/contact";
import LegalDoc from "@/components/LegalDoc";

export const metadata: Metadata = {
  title: "Privacy policy | Peak Pursuit",
  description: "What Peak Pursuit collects when you browse, write to us, or book a trek, and who we share it with.",
};

export default function PrivacyPage() {
  return (
    <LegalDoc title="Privacy policy" href="/privacy">
      <p>
        Peak Pursuit is a Nepali-owned trekking company in Kathmandu. This page says what we collect
        on this website, why we keep it, and who else sees it. Questions go to{" "}
        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
      </p>

      <h2>If you only browse</h2>
      <p>
        The public pages do not ask you to create an account, and we do not use advertising or
        analytics cookies. The guide portal (for our own staff) uses a sign-in cookie that stays
        on our site.
      </p>
      <p>
        Some pages show reviews and ratings from Google Maps, including each reviewer&apos;s photo.
        That photo loads from Google&apos;s servers, so your IP address reaches Google when your
        browser requests it. Google&apos;s{" "}
        <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer">
          privacy policy
        </a>{" "}
        describes what they do with that. If Google is unavailable, we show saved quotes instead,
        without those photos.
      </p>

      <h2>If you book or write to us</h2>
      <p>When you book a trek, or email or WhatsApp us, we keep what we need to plan it:</p>
      <ul>
        <li>Your name, email, phone number, and nationality</li>
        <li>The trek, dates, group size, and any upgrades</li>
        <li>Your trekking experience, and anything you tell us about insurance or special requests</li>
        <li>Medical conditions or allergies, if you choose to share them, so your guide can look after you</li>
      </ul>
      <p>
        We use this to confirm the booking, arrange the trek, and contact you about it. Your guide
        sees the details that affect the trail, including health notes you gave us. We do not sell
        personal information.
      </p>
      <p>
        The deposit is paid through Stripe. We never see or store your card number. Stripe receives
        the payment details and the name and email on the booking. Their{" "}
        <a href="https://stripe.com/privacy" target="_blank" rel="noopener noreferrer">
          privacy policy
        </a>{" "}
        covers that part. Medical notes are not sent to Stripe.
      </p>
      <p>
        Messages you send on WhatsApp are handled by WhatsApp. We keep the conversation so we can
        answer you and plan the trek.
      </p>

      <h2>How long we keep it</h2>
      <p>
        We keep booking records for the trek itself and for our accounts afterwards. Write to us if
        you want a copy, a correction, or deletion. We will do that unless we still need the record
        for the trip, a refund, or our accounts.
      </p>
    </LegalDoc>
  );
}
