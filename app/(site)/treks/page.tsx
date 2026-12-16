import type { Metadata } from "next";
import "./treks.css";
import "./trek-detail.css";
import HeroVideo from "@/components/HeroVideo";
import TreksBrowser from "@/components/treks/TreksBrowser";
import { ALL_TREKS, REGION_LIST } from "@/data/treks";

export const metadata: Metadata = {
  title: "All treks in Nepal, Tibet and Bhutan | Peak Pursuit",
  description:
    "Search and filter every Peak Pursuit trek by region, difficulty, length and interest, from a 6-day walk to Poon Hill to the Everest Three Passes.",
};

export default function TreksPage() {
  const regions = REGION_LIST.filter((r) => ALL_TREKS.some((t) => t.region === r.id));
  const countries = new Set(regions.map((r) => r.country)).size;
  return (
    <>
      <div className="page-hero page-hero-compact has-hero-video">
        <HeroVideo src="/images/treks-hero" poster="/images/treks-hero-poster.jpg" position="center 20%" />
        <div className="page-hero-content">
          <h1 className="display-lg" style={{ color: "var(--white)", marginBottom: "0.5rem" }}>
            All treks
          </h1>
          <p style={{ color: "rgba(255,255,255,0.85)", fontSize: "1.05rem" }}>
            {ALL_TREKS.length} routes across {regions.length} Himalayan regions in {countries} countries
          </p>
        </div>
      </div>
      <TreksBrowser />
    </>
  );
}
