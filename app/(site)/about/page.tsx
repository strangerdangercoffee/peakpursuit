import "./about.css";
import type { Metadata } from "next";
import Link from "next/link";
import Icon, { Stars, type IconName } from "@/components/Icon";
import HeroVideo from "@/components/HeroVideo";
import { TESTIMONIALS } from "@/data/testimonials";
import { whatsappWith } from "@/lib/contact";
import { getReviews } from "@/lib/googleReviews";

// Rendered per request so the Google reviews are fetched at runtime (cached for a week in lib/googleReviews.ts),
// not frozen into the build.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "About Peak Pursuit | Himalayan Guiding, With Care",
  description:
    "Peak Pursuit is a Nepali-owned trekking company in Kathmandu, founded in 2026 by Rajendra \"Raj\" Karki, a lead guide from Solukhumbu who has worked on these trails since 2005.",
};

/** "The Peak Pursuit difference": each point is something we actually do, not a slogan. */
const DIFFERENCE: { icon: IconName; title: string; text: string }[] = [
  {
    icon: "team",
    title: "Porters paid fairly",
    text: "Every porter earns a fair wage and carries for two trekkers at most. We look after our team as carefully as our guests.",
  },
  {
    icon: "checkcircle",
    title: "Your safety comes first",
    text: "Every guide holds a Nepal government trekking license and is trained in first aid and altitude sickness. They'll always choose your safety over the schedule.",
  },
  {
    icon: "calendar",
    title: "Planned around you",
    text: "We plan each trek around your pace and how much rest you need at altitude, and we sort out the permits, lodging and transport.",
  },
  {
    icon: "mountain",
    title: "Small groups",
    text: "Up to 12 people, or a private trek just for you. Small enough that Raj knows everyone by name.",
  },
  {
    icon: "duffel",
    title: "Gear and water included",
    text: "We lend you a heavy-weight down jacket, sleeping bag, duffel bag, trekking poles and microspikes, and your drinking water on the trek is included too.",
  },
  {
    icon: "pin",
    title: "Nepali-owned",
    text: "We're based in Kathmandu, so the money you spend on your trek stays in Nepal.",
  },
];

/** A fellow guide's words carry the most weight here. */
const QUOTE = TESTIMONIALS.find((t) => t.name.startsWith("Robert")) ?? TESTIMONIALS[0];

export default async function AboutPage() {
  const reviews = await getReviews();
  // Robert's words as Google has them, if Google returned his review; otherwise the saved excerpt.
  const live = [reviews.featured, ...reviews.rest].find((r) => r && r.name === QUOTE.name);
  return (
    <>
      {/* ══ HERO ══ */}
      <div className="about-hero has-hero-video">
        <HeroVideo src="/images/about-hero" poster="/images/about-hero-poster.jpg" position="center 15%" />
        <div className="about-hero-content">
          <h1 className="display-lg" style={{ color: "var(--white)", marginBottom: "0.75rem" }}>
            About Peak Pursuit
          </h1>
          <p className="about-hero-lead">
            We&apos;re a Nepali-owned trekking company in Kathmandu. Our founder, Raj, has worked on these
            trails since 2005. He started as a porter.
          </p>
        </div>
      </div>

      {/* ══ MEET RAJ ══ */}
      <section className="section" id="raj" aria-labelledby="raj-title">
        <div className="container-default">
          <div className="raj-grid">
            <div className="raj-photo">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/images/team/raj-teahouse.jpg" alt="Raj, smiling with a cup of milk tea, in a teahouse dining room" />
            </div>
            <div className="raj-body">
              <h2 className="display-md" id="raj-title" style={{ color: "var(--navy)", margin: "0 0 0.4rem" }}>
                Meet Raj
              </h2>
              <p className="raj-role">Rajendra Karki, founder, managing director and lead guide</p>
              <p>
                Raj was born in Solukhumbu, the district of Nepal that includes Mount Everest and the
                Khumbu valley. These mountains are home for him, and he has worked in them since 2005.
              </p>
              <p>
                He started out as a porter and worked his way up to lead guide. Since then he has
                guided travellers from all over the world on treks across Nepal and Tibet, and he has
                trained other guides along the way.
              </p>
              <p>
                Raj also has mountaineering experience. He has trained in first aid and map reading,
                along with other courses in mountain safety and tourism. He has done Buddhist studies
                too, so ask him about the monasteries you pass.
              </p>
              <p>
                He speaks Nepali, English and French. Walk with him for a day and you&apos;ll lose count of
                the guides, porters and teahouse owners who stop what they&apos;re doing to come over and say
                hello.
              </p>
              <dl className="raj-facts">
                <div>
                  <dt>From</dt>
                  <dd>Solukhumbu, Nepal</dd>
                </div>
                <div>
                  <dt>On these trails since</dt>
                  <dd>2005</dd>
                </div>
                <div>
                  <dt>Guides in</dt>
                  <dd>Nepal and Tibet</dd>
                </div>
                <div>
                  <dt>Languages</dt>
                  <dd>Nepali, English, French</dd>
                </div>
                <div className="raj-fact-wide">
                  <dt>Training</dt>
                  <dd>Trekking guide training at NATHM, first aid and navigation with KEEP, mountaineering, Buddhist studies</dd>
                </div>
              </dl>
            </div>
          </div>
        </div>
      </section>

      {/* ══ THE PEAK PURSUIT DIFFERENCE ══ */}
      <section className="section section-cream" aria-labelledby="diff-title">
        <div className="container-default">
          <div className="diff-head">
            <h2 className="display-md" id="diff-title">The Peak Pursuit difference</h2>
            <p>
              Raj carried loads on these trails before he ever led a group, so he knows how hard porters
              work and how often they&apos;re underpaid. He started Peak Pursuit in 2026 to run a trekking
              company differently. Here&apos;s what that means for your trek.
            </p>
          </div>
          <ul className="diff-list">
            {DIFFERENCE.map((d) => (
              <li key={d.title}>
                <Icon name={d.icon} size="1.5rem" />
                <div>
                  <h3>{d.title}</h3>
                  <p>{d.text}</p>
                </div>
              </li>
            ))}
          </ul>

          <figure className="diff-quote">
            <blockquote>
              <p className={live ? "diff-quote-live" : undefined}>&ldquo;{live?.text ?? QUOTE.quote}&rdquo;</p>
            </blockquote>
            <figcaption>
              {QUOTE.name}
              {QUOTE.note && <span>, {QUOTE.note.toLowerCase()}</span>}
            </figcaption>
            <a href={live?.reviewUrl ?? reviews.mapsUrl} target="_blank" rel="noopener noreferrer" className="diff-rating">
              <Stars count={Math.round(Number(reviews.score))} />
              <span>
                <strong>{reviews.score}</strong> on <span translate="no">Google Maps</span> from {reviews.count} reviews
              </span>
            </a>
          </figure>
        </div>
      </section>

      {/* ══ CTA ══ */}
      <section className="section">
        <div className="container-default">
          <div className="about-cta">
            <h2 className="display-md" style={{ color: "var(--white)", marginBottom: "1rem" }}>
              Start planning your trek
            </h2>
            <p>
              Tell us where you&apos;d like to go and roughly when. We&apos;ll help you work out the
              rest.
            </p>
            <div className="about-cta-buttons">
              <Link href="/treks" className="btn btn-primary btn-lg">Browse treks</Link>
              <a href={whatsappWith("Namaste! I'd like to plan a trek.")} className="btn btn-secondary btn-lg" target="_blank" rel="noopener noreferrer">
                Message us on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
