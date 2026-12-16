import "./trust-strip.css";
import Link from "next/link";
import Icon, { type IconName } from "@/components/Icon";

/**
 * "Why trek with us" card on trek pages: five reasons, each with a one-line answer,
 * so nothing needs a pop-up to explain it.
 */
const REASONS: { icon: IconName; title: string; text: string }[] = [
  { icon: "mountain", title: "Run by a former porter", text: "Raj started out carrying loads on these trails in 2005." },
  { icon: "checkcircle", title: "Trained guides", text: "Government-licensed, with first aid and altitude training." },
  { icon: "team", title: "Porters paid fairly", text: "A fair wage, and never more than two trekkers' bags each." },
  { icon: "duffel", title: "Gear and water included", text: "Down jacket, sleeping bag and poles on loan, plus your water." },
  { icon: "pin", title: "Nepali-owned", text: "Based in Kathmandu, so your money stays in Nepal." },
];

export default function TrustStrip({ moreLink = true, className = "" }: { moreLink?: boolean; className?: string }) {
  return (
    <section className={`trust-strip ${className}`} aria-labelledby="trust-title">
      <div className="container-default">
        <div className="trust-top">
          <h2 className="trust-title" id="trust-title">Why trek with us</h2>
          {moreLink && <Link href="/about" className="trust-more">Read our story</Link>}
        </div>
        <ul className="trust-list">
          {REASONS.map((r) => (
            <li key={r.title}>
              <span className="trust-icon"><Icon name={r.icon} size="1.15rem" /></span>
              <span className="trust-item-title">{r.title}</span>
              <span className="trust-item-text">{r.text}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
