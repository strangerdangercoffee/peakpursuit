import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import "../../treks/treks.css";
import "./region.css";
import RegionTreks from "@/components/treks/RegionTreks";
import RegionMap from "@/components/treks/RegionMap";
import { getRegionMap } from "@/data/treks/regionRoutes";
import { CLASSICS, browseItems, sortItems } from "@/lib/trekBrowse";
import TrekGallery from "@/components/trek/TrekGallery";
import { ALL_TREKS } from "@/data/treks";
import { num, trekHref, treksOf } from "@/lib/treks";
import { whatsappWith } from "@/lib/contact";
import { UnitAlt, UnitText, UnitsProvider, UnitsToggle } from "@/lib/units";
import { REGION_PAGES_LIVE, getRegionPage, regionAboutHeading, regionBestMonths, regionHeading, regionHero, regionPhotos, regionShortName } from "@/lib/regions";

export function generateStaticParams() {
  return REGION_PAGES_LIVE.map((id) => ({ id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const r = getRegionPage((await params).id);
  if (!r) return {};
  return {
    title: `${regionHeading(r)}: treks, when to go and permits | Peak Pursuit`,
    description: r.tagline,
  };
}

export default async function RegionPage({ params }: { params: Promise<{ id: string }> }) {
  const r = getRegionPage((await params).id);
  if (!r) notFound();
  const treks = ALL_TREKS.filter((t) => t.region === r.id);
  const days = treks.map((t) => t.days);
  const highest = Math.max(...treks.map((t) => t.maxAlt));
  const prices = treks.map((t) => t.price).filter((p): p is number => !!p);
  const hero = regionHero(r);
  const bestMonths = regionBestMonths(r.id);
  const gallery = regionPhotos(r);
  const mapData = getRegionMap(r.id);
  // Same order as the cards: classics in our order (Everest Base Camp first), then the rest easiest first.
  const ordered = sortItems(browseItems().filter((it) => it.region === r.id), "region");
  const classicOrder = [...CLASSICS];
  const rank = (id: string) => (CLASSICS.has(id) ? classicOrder.indexOf(id) : 1000 + ordered.findIndex((it) => it.id === id));
  const mapTreks = treksOf(r.id)
    .map((t) => ({ id: t.id, title: t.title, days: t.days, difficulty: t.difficulty, href: trekHref(t), classic: ordered.find((it) => it.id === t.id)?.classic ?? false }))
    .sort((a, b) => rank(a.id) - rank(b.id));

  return (
    <UnitsProvider>
      <div
        className="page-hero page-hero-compact region-hero"
        style={hero ? { backgroundImage: `url('${hero.src}')`, backgroundPosition: hero.position ?? "center" } : undefined}
      >
        <div className="page-hero-content">
          <nav aria-label="Breadcrumb" className="region-crumbs">
            <Link href="/treks">Treks</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{r.name}</span>
          </nav>
          <h1 className="display-lg" style={{ color: "var(--white)", margin: "0 0 0.5rem" }}>{regionHeading(r)}</h1>
          <p className="region-hero-lead"><UnitText text={r.tagline} /></p>
        </div>
      </div>

      {/* ── Quick facts, overlapping the bottom of the hero ── */}
      <div className="region-facts-wrap">
        <dl className="container-default region-facts" aria-label={`${r.name} at a glance`}>
          <div>
            <dt>Trek length</dt>
            <dd>{Math.min(...days)} to {Math.max(...days)} days</dd>
          </div>
          <div>
            <dt>Highest point on our routes</dt>
            <dd className="region-facts-alt">
              <UnitAlt m={highest} />
              <UnitsToggle className="region-units" />
            </dd>
          </div>
          {prices.length > 0 && (
            <div>
              <dt>Prices from</dt>
              <dd>${num(Math.min(...prices))} per person</dd>
            </div>
          )}
          {bestMonths && (
            <div>
              <dt>Best months</dt>
              <dd>{bestMonths}</dd>
            </div>
          )}
        </dl>
      </div>

      {/* ── About the region ── */}
      <section className="section region-about" aria-labelledby="about-title">
        <div className="container-default region-about-grid">
          <h2 className="display-md" id="about-title">{regionAboutHeading(r.id)}</h2>
          <div className="region-intro">
            {r.intro.map((p, i) => (
              <p key={i}><UnitText text={p} /></p>
            ))}
          </div>
        </div>
      </section>

      {/* ── Treks ── */}
      <section className="section region-treks" aria-labelledby="treks-title">
        <div className="container-default">
          <div className="region-treks-head">
            <div>
              <h2 className="display-md" id="treks-title">{r.name} treks</h2>
              <p>{treks.length} treks{treks.some((x) => CLASSICS.has(x.id)) ? ", with our classics first" : ""}.</p>
            </div>
            <div className="region-treks-tools">
              <div className="region-units-row">
                <span aria-hidden="true">Units</span>
                <UnitsToggle className="region-units" />
              </div>
              <Link href={`/treks?region=${r.id}`} className="region-more">Filter and compare these treks</Link>
            </div>
          </div>
          {mapData && <RegionMap data={mapData} treks={mapTreks} poster={hero?.src} />}
          <RegionTreks regionId={r.id} regionName={regionShortName(r.id, r.name)} />
        </div>
      </section>

      {/* ── Plan your trip ── */}
      <section className="section section-cream region-plan" aria-labelledby="plan-title">
        <div className="container-default">
          <h2 className="display-md" id="plan-title">Plan your trip</h2>
          <div className="region-plan-grid">
            <div>
              <h3>When to go</h3>
              <p><UnitText text={r.bestSeasons} /></p>
            </div>
            <div>
              <h3>Permits</h3>
              <p><UnitText text={r.permitsSummary} /></p>
              <p className="region-plan-note">We arrange the permits for every trek, so you don&apos;t need to apply yourself.</p>
            </div>
            <div>
              <h3>Getting there</h3>
              <p><UnitText text={r.gettingThere} /></p>
            </div>
          </div>
          {r.operatorNote && (
            <p className="region-operator">
              <strong>How these trips are run.</strong> <UnitText text={r.operatorNote} />
            </p>
          )}
        </div>
      </section>

      {/* ── Photos ── */}
      {gallery.photos.length > 0 && (
        <section className="section region-gallery-wrap" aria-labelledby="photos-title">
          <div className="container-default">
            <h2 className="display-md region-gallery-title" id="photos-title">{gallery.title}</h2>
            {gallery.lead && <p className="region-gallery-lead">{gallery.lead}</p>}
            <TrekGallery photos={gallery.photos} />
          </div>
        </section>
      )}

      {/* ── Help choosing ── */}
      <section className="section region-cta">
        <div className="container-default region-cta-box">
          <div>
            <h2>Not sure which trek is right for you?</h2>
            <p>Answer three quick questions and we&apos;ll suggest a few, or send us a message and we&apos;ll talk it through.</p>
          </div>
          <div className="region-cta-actions">
            <Link href="/#find" className="btn btn-primary btn-lg">Find your trek</Link>
            <a href={whatsappWith(`Namaste! I'm thinking about a trek in ${r.name}.`)} className="btn btn-secondary btn-lg" target="_blank" rel="noopener noreferrer">
              Ask us a question
            </a>
          </div>
        </div>
      </section>
    </UnitsProvider>
  );
}
