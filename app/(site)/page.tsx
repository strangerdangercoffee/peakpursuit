import "./home.css";
import Link from "next/link";
import Icon, { Stars } from "@/components/Icon";
import HomeHero from "@/components/home/HomeHero";
import HomeTrekCard from "@/components/home/HomeTrekCard";
import TrekQuiz from "@/components/home/TrekQuiz";
import { LEAD_GUIDE } from "@/data/team";
import { regionSummaries, trekSummaries } from "@/lib/homeTreks";
import HomeReviews from "@/components/home/HomeReviews";
import { getReviews } from "@/lib/googleReviews";
import { hasRegionPage, regionPath } from "@/lib/regions";
import { WHATSAPP_URL, whatsappWith } from "@/lib/contact";

// Rendered per request so the Google reviews are fetched at runtime (cached for a week in lib/googleReviews.ts),
// not frozen into the build.
export const dynamic = "force-dynamic";

/** Treks shown under "Popular treks", in this order. */
// Three of Nepal's best-known treks, from a short, easy one to a two-week classic.
const POPULAR = ["ebc", "annapurna-base-camp", "annapurna-poon-hill"];

export default async function HomePage() {
  const reviews = await getReviews();
  const treks = trekSummaries();
  const popular = POPULAR.map((id) => treks.find((t) => t.id === id)).filter((t): t is NonNullable<typeof t> => !!t);
  const regions = regionSummaries();

  return (
    <>
      <HomeHero rating={{ score: reviews.score, count: reviews.count }} />

      {/* ══ POPULAR TREKS + REGIONS ══ */}
      <section className="section" id="treks" aria-labelledby="treks-title">
        <div className="container-default">
          <div className="home-head home-head-row">
            <div>
              <h2 className="display-md home-h2" id="treks-title">Popular treks</h2>
              <p className="home-lead">{treks.length} treks across Nepal, Tibet and Bhutan. Here are three classics to start with.</p>
            </div>
            <Link href="/treks" className="home-link">See all {treks.length} treks</Link>
          </div>
          <ul className="hc-grid">
            {popular.map((t) => (
              <li key={t.id}>
                <HomeTrekCard trek={t} />
              </li>
            ))}
          </ul>

          <h3 className="home-h3">Treks by region</h3>
          <ul className="home-regions">
            {regions.map((r) => (
              <li key={r.id}>
                <Link href={hasRegionPage(r.id) ? regionPath(r.id) : `/treks?region=${r.id}`}>
                  <span className="home-region-name">{r.name}</span>
                  <span className="home-region-meta">
                    {r.country}, {r.count} {r.count === 1 ? "trek" : "treks"}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ══ FIND YOUR TREK ══ */}
      <section className="section section-cream" id="find" aria-labelledby="find-title">
        <div className="container-default">
          <div className="home-head">
            <h2 className="display-md home-h2" id="find-title">Find your trek</h2>
            <p className="home-lead">Answer three quick questions and we&apos;ll suggest a few treks to start with.</p>
          </div>
          <TrekQuiz treks={treks} />
        </div>
      </section>

      {/* ══ WHO WE ARE ══ */}
      <section className="section home-raj" id="about" aria-labelledby="raj-title">
        <div className="container-default home-raj-grid">
          <div className="home-raj-photo">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={LEAD_GUIDE.photo.src} alt={LEAD_GUIDE.photo.alt} style={{ objectPosition: LEAD_GUIDE.photo.position }} />
          </div>
          <div className="home-raj-body">
            <h2 className="display-md home-h2" id="raj-title">Meet {LEAD_GUIDE.name}, your guide</h2>
            <p className="home-raj-role">{LEAD_GUIDE.fullName}, {LEAD_GUIDE.role.toLowerCase()}</p>
            <p className="home-raj-story">{LEAD_GUIDE.teaser}</p>
            <div className="home-raj-actions">
              <Link href="/about" className="btn btn-dark">Read Raj&apos;s story</Link>
              <a href={whatsappWith("Namaste! I'm thinking about a trek.")} className="home-link" target="_blank" rel="noopener noreferrer">
                <Icon name="chat" size="1.1rem" /> Message us on WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ══ WHY PEAK PURSUIT (what every trek includes, and how booking works) ══ */}
      <section className="section section-cream" id="why" aria-labelledby="why-title">
        <div className="container-default">
          <div className="home-head">
            <h2 className="display-md home-h2" id="why-title">Why trek with Peak Pursuit</h2>
            <p className="home-lead">A good trek comes down to the little things, so we take care of them for you.</p>
          </div>
          <ul className="home-why">
            <li>
              <Icon name="mountain" size="1.5rem" />
              <h3>Run by a former porter</h3>
              <p>
                Raj started out carrying loads in 2005 and worked his way up to lead guide. Twenty years on, guides,
                porters and teahouse owners across the mountains know and respect him.
              </p>
            </li>
            <li>
              <Icon name="checkcircle" size="1.5rem" />
              <h3>Your safety comes first</h3>
              <p>
                Our guides are trained in first aid and altitude sickness, and they&apos;ll always choose your
                safety over the schedule.
              </p>
            </li>
            <li>
              <Icon name="duffel" size="1.5rem" />
              <h3>We sweat the details</h3>
              <p>
                We lend you essential gear like down jackets and trekking poles, and your drinking water is on us.
                Your guide orders your meals at each teahouse and will know how you take your tea by the second
                day.
              </p>
            </li>
            <li>
              <Icon name="team" size="1.5rem" />
              <h3>Porters paid fairly</h3>
              <p>
                Every porter earns a fair wage and carries for two trekkers at most. We look after our team as
                carefully as our guests.
              </p>
            </li>
          </ul>
          <p className="home-note">
            <Link href="/about">Read about the Peak Pursuit difference</Link>
          </p>
        </div>
      </section>

      {/* ══ TESTIMONIALS (live from Google, refreshed daily) ══ */}
      <HomeReviews data={reviews} />

      {/* ══ CTA ══ */}
      <section className="section home-cta-wrap">
        <div className="container-default">
          <div className="cta-banner">
            <div className="cta-banner-bg" />
            <div className="cta-banner-content">
              <h2 className="display-md" style={{ color: "var(--white)", marginBottom: "1rem" }}>Plan your trek with us</h2>
              <p className="home-cta-text">
                Pick a trek and hold your place with a 50% deposit. If you&apos;d rather talk it through first,
                send us a message.
              </p>
              <div className="home-cta-buttons">
                <Link href="/treks" className="btn btn-primary btn-lg">Browse treks</Link>
                <a href={WHATSAPP_URL} className="btn btn-secondary btn-lg" target="_blank" rel="noopener noreferrer">Ask us a question</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
