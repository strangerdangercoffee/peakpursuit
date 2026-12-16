import Link from "next/link";
import DifficultyBadge from "@/components/DifficultyBadge";
import type { TrekSummary } from "@/lib/homeTreks";

/** Trek card for the homepage: the whole card links to the trek. */
export default function HomeTrekCard({ trek, headingLevel = 3 }: { trek: TrekSummary; headingLevel?: 3 | 4 }) {
  const H = headingLevel === 3 ? "h3" : "h4";
  return (
    <Link href={trek.href} className="hc-card">
      <div className="hc-img">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={trek.img} alt="" loading="lazy" style={trek.imgPosition ? { objectPosition: trek.imgPosition } : undefined} />
        <DifficultyBadge level={trek.difficulty} />
      </div>
      <div className="hc-body">
        <H className="hc-title">{trek.title}</H>
        <p className="hc-meta">
          {trek.days} days, up to {trek.maxAlt}
        </p>
        <p className="hc-price">{trek.price ? <>From <strong>{trek.price}</strong> USD</> : <strong>Ask for a quote</strong>}</p>
      </div>
    </Link>
  );
}
