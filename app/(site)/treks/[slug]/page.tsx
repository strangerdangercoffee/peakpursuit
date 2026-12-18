import "../trek-detail.css";
import "./trek-page.css";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import type { Difficulty, Trek } from "@/data/treks/types";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ALL_TREKS } from "@/data/treks";
import { getRoute } from "@/data/treks/routes";
import { getFaqs } from "@/data/treks/faqs";
import { getExtras } from "@/data/treks/extras";
import { packingFor, providedGearFor } from "@/data/packing";
import { addonsFor } from "@/data/addons";
import { LUGGAGE, NEPAL_VISA, lodgingFor, quickTipsFor, visaFor } from "@/data/trailInfo";
import { PRIVATE_GUIDE_PER_PERSON } from "@/lib/pricing";
import Icon, { type IconName } from "@/components/Icon";
import ItineraryExplorer from "@/components/trek/ItineraryExplorer";
import InfoTip from "@/components/trek/InfoTip";
import TrekGallery from "@/components/trek/TrekGallery";
import TrustStrip from "@/components/TrustStrip";
import PackingList from "@/components/trek/PackingList";
import MobileBookBar from "@/components/trek/MobileBookBar";
import DifficultyBadge, { DifficultyPeaks } from "@/components/DifficultyBadge";
import ReadMore from "@/components/trek/ReadMore";
import SubnavSpy from "@/components/trek/SubnavSpy";
import { UnitAlt, UnitDist, UnitText, UnitsProvider, UnitsToggle } from "@/lib/units";
import { hoursLabel, walkHours } from "@/lib/walking";
import { DIFFICULTY, altLabel, getRegion, maxAltShort, getTrekBySlug, hasTrekPage, priceLabel, similarTreks, trekHref, trekImageSrc, trekPath, trekSlug } from "@/lib/treks";

// Unknown slugs 404 in the page below. Leave dynamic params on: Cloudflare has no
// prerender cache, and `dynamicParams = false` turns every cache miss into a 404.
export function generateStaticParams() {
  return ALL_TREKS.filter(hasTrekPage).map((t) => ({ slug: trekSlug(t) }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const t = getTrekBySlug((await params).slug);
  if (!t) return {};
  const region = getRegion(t.region);
  // Add "Trek" unless the name already says what kind of trip it is.
  const name = /\b(trek|trail|walk|climbing|summit|traverse|kora)$|\bcircuit\b/i.test(t.title) ? t.title : `${t.title} ${t.tags.includes("peak") ? "Summit" : "Trek"}`;
  const title = `${name}: ${t.days} Days | Peak Pursuit`;
  const description = `${t.days}-day ${name} in the ${region?.name ?? "Himalaya"}, with a Nepali-owned company. Max ${altLabel(
    t.maxAlt
  )}, groups of up to 12, from ${priceLabel(t)} per person. Day-by-day itinerary, route map and packing list.`;
  return {
    title,
    description,
    alternates: { canonical: trekPath(t) },
    openGraph: { title, description, images: t.hero?.src ? [{ url: t.hero.src, alt: t.hero.alt }] : undefined },
  };
}

const WHATSAPP = "https://wa.me/9779851173143"; // same number as the footer
const EMAIL = "support@peakpursuitnepal.com";

const EVERY_TREK: { icon: IconName; title: string; text: string }[] = [
  { icon: "meal", title: "Three meals a day", text: "Plus three cups of tea or coffee a day on the trek. Snacks are extra." },
  { icon: "water", title: "Drinking water", text: "Included on the trek, except at Gorak Shep." },
  { icon: "duffel", title: "Gear on loan", text: "Heavy-weight down jacket, sleeping bag, duffel bag, trekking poles and microspikes." },
  { icon: "team", title: "Groups of up to 12", text: "Or a private trek with a guide to yourselves." },
];

function jsonLd(data: unknown) {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}

export default async function TrekPage({ params }: { params: Promise<{ slug: string }> }) {
  const t = getTrekBySlug((await params).slug);
  if (!t || !hasTrekPage(t)) notFound();

  const region = getRegion(t.region);
  const d = DIFFICULTY[t.difficulty];
  const route = getRoute(t.id);
  const faqs = getFaqs(t.id);
  const extras = getExtras(t.id);
  const photos = extras.photos ?? [];
  const packing = packingFor(t);
  // Sections alternate white / tinted backgrounds in page order (overview is white, the
  // itinerary is always tinted), skipping sections this trek doesn't have.
  const sectionOrder = ["overview", "itinerary", photos.length > 0 ? "photos" : "", "included", "fitness", "essentials", "packing", "faqs"].filter(Boolean);
  const tint = (id: string) => (sectionOrder.indexOf(id) % 2 === 1 ? " tp-section-tint" : "");
  const bookHref = `/book?trek=${encodeURIComponent(t.id)}`;
  const upgrades = [
    {
      id: "private",
      name: "Private trek",
      description: "A guide just for you or your group, on the dates you choose.",
      price: PRIVATE_GUIDE_PER_PERSON,
      unit: "per person",
      note: undefined as string | undefined,
    },
    ...addonsFor(t).map((a) => ({
      id: a.id,
      name: a.name,
      description: a.description,
      price: a.pricePerPerson,
      unit: a.unit,
      note: a.note,
    })),
  ];
  const similar = similarTreks(t);
  const effort = effortStats(t);

  const lodging = lodgingFor(t);
  const quickTips = quickTipsFor(t);
  const hasLodgeUpgrade = upgrades.some((u) => u.id === "lodge-upgrade");
  const safety = extras.safety ?? t.safetyNotes.map((note) => ({ icon: safetyIcon(note), title: "", text: note }));
  const visa = region?.country === "Nepal" ? visaFor(t.days) : null;
  const customizeMail =
    `mailto:${EMAIL}?subject=${encodeURIComponent(`Custom ${t.title} trek`)}` +
    `&body=${encodeURIComponent(
      `Namaste! I'd like a custom version of the ${t.title} trek.\n\nRough dates:\nNumber of people:\nWhat I'd like to change:\n`
    )}`;
  const customizeWa = `${WHATSAPP}?text=${encodeURIComponent(`Namaste! I'd like a custom version of the ${t.title} trek.`)}`;
  const ask = `${WHATSAPP}?text=${encodeURIComponent(`Namaste! I have a question about the ${t.title} trek.`)}`;
  const hasGorakShep = t.itinerary.some((x) => /gorak shep/i.test(x.stay + x.title));
  const partner = t.operator === "partner";
  const partnerWho = region?.country === "Bhutan" ? "Bhutanese" : region?.country === "China" || t.region === "tibet" ? "Tibetan" : "local";
  const everyTrek = partner
    ? [
        { icon: "team" as IconName, title: "A licensed local operator", text: `A licensed ${partnerWho} agency runs the trip on the ground, with its own guide, driver and crew.` },
        { icon: "calendar" as IconName, title: "Planned with us", text: "We plan the trip with you and arrange flights, visas and permits with our partner." },
        { icon: "info" as IconName, title: "Price confirmed at booking", text: "We confirm the final price and dates with our partner before your trip." },
      ]
    : EVERY_TREK.map((x) => (x.icon === "water" && !hasGorakShep ? { ...x, text: "Included on the trek." } : x));

  const structured = [
    {
      "@context": "https://schema.org",
      "@type": "TouristTrip",
      name: `${t.title} Trek`,
      description: t.tagline,
      touristType: "Trekkers",
      image: t.hero?.src,
      itinerary: {
        "@type": "ItemList",
        itemListElement: t.itinerary.map((day, i) => ({
          "@type": "ListItem",
          position: i + 1,
          item: { "@type": "TouristAttraction", name: `Day ${day.day}: ${day.title}` },
        })),
      },
      offers: t.price ? { "@type": "Offer", price: t.price, priceCurrency: "USD", availability: "https://schema.org/InStock" } : undefined,
      provider: {
        "@type": "TravelAgency",
        name: "Peak Pursuit Trekking",
        address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
      },
    },
    faqs.length
      ? {
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: stripLinks(f.a) } })),
        }
      : null,
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: "/" },
        { "@type": "ListItem", position: 2, name: "Treks", item: "/treks" },
        { "@type": "ListItem", position: 3, name: t.title, item: trekPath(t) },
      ],
    },
  ].filter(Boolean);

  return (
    <UnitsProvider>
      {/* One block per item: some readers (browser extensions, older crawlers) expect a single object, not a list. */}
      {structured.map((item, i) => (
        <script key={i} type="application/ld+json" dangerouslySetInnerHTML={jsonLd(item)} />
      ))}

      {/* ══ HERO ══ */}
      <header className="tp-hero">
        {t.hero?.src && (
          // eslint-disable-next-line @next/next/no-img-element
          <img className="tp-hero-img" src={t.hero.src} alt={t.hero.alt} loading="eager" style={t.hero.position ? { objectPosition: t.hero.position } : undefined} />
        )}
        <div className="tp-hero-shade" />
        <div className="tp-hero-inner">
          <nav className="tp-crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link href="/treks">Treks</Link>
            <span aria-hidden="true">/</span>
            <Link href={`/treks?region=${t.region}`}>{region?.name ?? "Region"}</Link>
          </nav>
          <h1 className="tp-title">{t.title}</h1>
          <p className="tp-tagline"><UnitText text={t.tagline} /></p>
          <dl className="tp-facts">
            <div><dt>Duration</dt><dd>{t.days} days</dd></div>
            <div><dt>Max altitude</dt><dd><UnitAlt m={t.maxAlt} /></dd></div>
            <div className="tp-fact-diff"><dt>Difficulty</dt><dd><a href="#fitness" title={d.desc}><DifficultyPeaks level={t.difficulty} /> {d.label}<span className="sr-only">, level {d.rank} of 4. See fitness and safety</span></a></dd></div>
            <div><dt>Best season</dt><dd>{t.seasonBadge}</dd></div>
            <div><dt>Group size</dt><dd>Up to 12</dd></div>
            <div className="tp-fact-units"><dt>Units</dt><dd><UnitsToggle className="units-toggle-dark" /></dd></div>
          </dl>
          <div className="tp-hero-cta" id="tp-hero-cta">
            <div className="tp-price">
              <div><span>From</span> <strong>{priceLabel(t)}</strong> <span>USD per person</span></div>
              <p className="tp-deposit">{partner ? "Book with a 50% deposit. We confirm the final price with our partner before your trip." : "Book with a 50% deposit. Pay the rest in cash when you arrive in Kathmandu."}</p>
            </div>
            <div className="tp-hero-buttons">
              <Link href={bookHref} className="btn btn-primary btn-lg">Book this trek</Link>
              <a href={ask} className="btn btn-secondary btn-lg" target="_blank" rel="noopener noreferrer">
                <Icon name="chat" size="1.1rem" /> Ask us a question
              </a>
            </div>
          </div>
        </div>
      </header>

      {/* Wrapper ends after the final CTA, so the sticky section nav (and its Book button) lets go before Similar treks. */}
      <div className="tp-body">
      {/* ══ SECTION NAV ══ */}
      <nav className="tp-subnav" aria-label="On this page">
        <div className="tp-subnav-inner">
          <div className="tp-subnav-links">
            <a href="#overview">Overview</a>
            <a href="#itinerary">Itinerary &amp; map</a>
            {photos.length > 0 && <a href="#photos">Photos</a>}
            <a href="#included">What&apos;s included</a>
            <a href="#fitness">Fitness &amp; safety</a>
            <a href="#essentials">Essential info</a>
            <a href="#packing">Packing list</a>
            {faqs.length > 0 && <a href="#faqs">FAQs</a>}
          </div>
          <div className="tp-subnav-tools">
            <Link href={bookHref} className="tp-subnav-book">Book from {priceLabel(t)}</Link>
          </div>
        </div>
      </nav>

      {/* ══ OVERVIEW ══ */}
      <section className="tp-section" id="overview">
        <div className="container-default tp-overview">
          <div className="tp-prose">
            <h2 className="display-sm tp-h2">Overview</h2>
            {t.overview.length > 0 && <p><UnitText text={t.overview[0]} /></p>}
            {t.overview.length > 1 && (
              <ReadMore>
                {t.overview.slice(1).map((p, i) => (
                  <p key={i}><UnitText text={p} /></p>
                ))}
              </ReadMore>
            )}
            <dl className="tp-glance">
              <div><dt>Starts</dt><dd>{t.startPoint}</dd></div>
              <div><dt>Ends</dt><dd>{t.endPoint}</dd></div>
              <div><dt>Stay</dt><dd>{t.accommodation}s along the trail</dd></div>
              {t.distanceKm ? <div><dt>Distance</dt><dd><UnitDist km={t.distanceKm} prefix="About " /></dd></div> : null}
            </dl>
          </div>
          <aside className="tp-card">
            <h3>Highlights</h3>
            <ul className="tm-list tm-list-arrow">
              {t.highlights.map((h, i) => (
                <li key={i}><UnitText text={h} /></li>
              ))}
            </ul>
          </aside>
        </div>
      </section>

      {/* ══ WHY PEAK PURSUIT (compact reminder, same on every trek and the homepage) ══ */}
      <TrustStrip />

      {/* ══ ITINERARY & MAP ══ */}
      <section className="tp-section tp-section-tint" id="itinerary">
        <div className="container-default">
          <div className="tp-head">
            <h2 className="display-sm tp-h2">Itinerary &amp; map</h2>
          </div>
          <ItineraryExplorer trek={t} route={route} />
          <div className="tp-custom">
            <div>
              <h3>Customize this trek</h3>
              <p>
                This itinerary is a starting point. We can build in extra rest days, start on dates that suit you, slow the
                pace, make it private or add time in Kathmandu. Tell us what you have in mind and we&apos;ll send you a custom
                itinerary and price.
              </p>
            </div>
            <div className="tp-custom-buttons">
              <a href={customizeMail} className="btn btn-dark">
                <Icon name="mail" size="1.05rem" /> Email us
              </a>
              <a href={customizeWa} className="btn btn-outline-navy" target="_blank" rel="noopener noreferrer">
                <Icon name="chat" size="1.05rem" /> WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ══ PHOTOS ══ */}
      {photos.length > 0 && (
        <section className="tp-section" id="photos">
          <div className="container-default">
            <div className="tp-head">
              <h2 className="display-sm tp-h2">Photos</h2>
            </div>
            <TrekGallery photos={photos} />
          </div>
        </section>
      )}

      {/* ══ INCLUDED ══ */}
      <section className={`tp-section${tint("included")}`} id="included">
        <div className="container-default">
          <div className="tp-head">
            <h2 className="display-sm tp-h2">What&apos;s included</h2>
          </div>
          <div className={`tp-every tp-swipe${partner ? " tp-every-3" : ""}`} tabIndex={0} role="region" aria-label={partner ? "How this trip is run" : "Included on every trek"}>
            {everyTrek.map((x) => (
              <div className="tp-every-item" key={x.title}>
                <span className="tp-every-icon"><Icon name={x.icon} size="1.3rem" /></span>
                <div>
                  <strong>{x.title}</strong>
                  <p><UnitText text={x.text} /></p>
                </div>
              </div>
            ))}
          </div>
          <div className="tp-incl">
            <div>
              <h3>Also included</h3>
              <ul className="tp-incl-list">
                {t.included.map((x, i) => (
                  <li key={i}>
                    <Icon name="check" size="1rem" />
                    <UnitText text={x.replace(/\s*\(see the permit list above\)/i, "")} />
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h3>Not included</h3>
              <ul className="tp-incl-list tp-incl-no">
                {t.excluded.map((x, i) => (
                  <li key={i}>
                    <Icon name="close" size="0.95rem" />
                    <UnitText text={x} />
                  </li>
                ))}
              </ul>
            </div>
          </div>
          {!partner && (
            <div className="tp-upgrades" id="upgrades">
              <h3>Optional upgrades</h3>
              <p className="tp-upgrades-intro">
                Add any of these when you book. Prices are per person, in US dollars.
              </p>
              <ul className="tp-pricelist" aria-label="Optional upgrades">
                {upgrades.map((u) => (
                  <li key={u.id}>
                    <div className="tp-upgrade-text">
                      <strong>{u.name}</strong>
                      <p><UnitText text={u.description} /></p>
                      {u.note && <p className="tp-upgrade-note"><UnitText text={u.note} /></p>}
                    </div>
                    <div className="tp-upgrade-side">
                      <span className="tp-upgrade-price">+${u.price.toLocaleString("en-US")}<small>{u.unit}</small></span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* ══ FITNESS & SAFETY ══ */}
      <section className={`tp-section${tint("fitness")}`} id="fitness">
        <div className="container-default">
          <div className="tp-head">
            <h2 className="display-sm tp-h2">Fitness &amp; safety</h2>
          </div>
          <h3 className="tp-safe-title tp-sub-first">How hard is it?</h3>

          {/* Where this trek sits on our 4-level scale */}
          <ol className="tp-scale" aria-label={`Difficulty: ${d.label}, level ${d.rank} of 4`}>
            {(Object.keys(DIFFICULTY) as Difficulty[]).map((k) => {
              const lv = DIFFICULTY[k];
              const here = k === t.difficulty;
              return (
                <li key={k} className={`tp-scale-step${here ? " is-here" : ""}${lv.rank < d.rank ? " is-below" : ""}`} aria-current={here ? "true" : undefined}>
                  <DifficultyPeaks level={k} />
                  <strong>
                    {lv.label}
                    {here && (
                      <>
                        {" "}
                        <InfoTip label="How we rate treks">
                          We rate every trek on four levels, from Easy-going to Expedition, by how long the walking days are, how
                          high you go and how rough the trail is. <Link href="/treks#difficulty">See all four levels</Link>
                        </InfoTip>
                      </>
                    )}
                  </strong>
                  {here && <span className="tp-scale-here">This trek</span>}
                </li>
              );
            })}
          </ol>
          <p className="tp-scale-desc">
            <UnitText text={d.desc} />
          </p>

          {/* The numbers that make it hard */}
          <dl className="tp-effort">
            {effort.longest && (
              <div><dt>Longest day</dt><dd>{effort.longest}</dd><span>Day {effort.longestDay}</span></div>
            )}
            <div><dt>Highest point</dt><dd><UnitAlt m={t.maxAlt} /></dd><span>{maxAltShort(t)}</span></div>
            {effort.highNights > 0 && (
              <div><dt>Nights above <UnitAlt m={4000} /></dt><dd>{effort.highNights}</dd><span>of {t.days - 1}</span></div>
            )}
            {effort.gain > 0 && (
              <div><dt>Biggest climb to bed</dt><dd>+<UnitAlt m={effort.gain} /></dd><span>Day {effort.gainDay}</span></div>
            )}
          </dl>

          <div className="tp-fit-grid">
            <div>
              <p className="tp-lede"><UnitText text={t.fitness} /></p>
            </div>
            <aside className="tp-fit-side">
              <Link href="/prepare#fitness" className="tp-train-link">
                <Icon name="calendar" size="1.2rem" />
                <span>
                  <strong>Start training 12 weeks out</strong>
                  <small>Follow our week-by-week training plan</small>
                </span>
                <span aria-hidden="true">→</span>
              </Link>
            </aside>
          </div>
          <h3 className="tp-safe-title">How we keep you safe</h3>
          <ul className="tp-safety-cards">
            {safety.map((x, i) => (
              <li key={i}>
                <span className="tp-every-icon"><Icon name={x.icon} size="1.2rem" /></span>
                <div>
                  {x.title && <strong>{x.title}</strong>}
                  <p><UnitText text={x.text} /></p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ══ ESSENTIAL INFO (life on the trail, permits and visa) ══ */}
      <section className={`tp-section${tint("essentials")}`} id="essentials">
        <div className="container-default">
          <div className="tp-head">
            <h2 className="display-sm tp-h2">Essential info</h2>
          </div>
          <dl className="tp-handbook">
            {lodging && (
              <div id="trail">
                <dt>Where you&apos;ll stay</dt>
                <dd>
                  <p><UnitText text={lodging.text} /></p>
                </dd>
              </div>
            )}
            {lodging && (
              <div>
                <dt>Extras at the lodge</dt>
                <dd>
                  <p>You pay for these yourself, in cash. Prices go up the higher you go.</p>
                  <table className="tp-extras">
                    <tbody>
                      {lodging.extras.map((x) => (
                        <tr key={x.name}>
                          <th scope="row">{x.name}</th>
                          <td className="tp-extras-price">{x.price}</td>
                          <td><UnitText text={x.note} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {hasLodgeUpgrade && (
                    <p className="tp-handbook-aside">
                      Want your own bathroom and hot shower? Add the <a href="#upgrades">lodge upgrade</a>.
                      {t.region === "everest" ? " Between Lukla and Namche, upgraded lodges usually have charging and Wi-Fi in your room too." : ""}
                    </p>
                  )}
                </dd>
              </div>
            )}
            {quickTips.map((x) => (
              <div key={x.title}>
                <dt>{x.title}</dt>
                <dd>
                  <p><strong>{x.value}.</strong> <UnitText text={x.text} /></p>
                </dd>
              </div>
            ))}
            <div id="permits">
              <dt>Permits</dt>
              <dd>
                <p>{partner ? "Our partner agency arranges these for you." : t.permits.length === 2 ? "Both permits are included in your price, and we arrange them for you." : "Permits are included in your price, and we arrange them for you."}</p>
                <ul className="tp-handbook-list">
                  {t.permits.map((p, i) => (
                    <li key={i}>
                      <strong>{p.name}.</strong> <UnitText text={p.note.replace(/^Included\.\s*/, "")} />
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
            {visa && (
              <div>
                <dt>Your Nepal visa</dt>
                <dd>
                  <p>
                    You get this one yourself, on arrival at Kathmandu airport. The{" "}
                    <strong>{visa.days}-day visa (US${visa.fee})</strong> covers this trek with a few days to spare. Bring the fee in US
                    dollars cash, and fill in the arrival form on the Department of Immigration website before you fly to skip a
                    queue. Other lengths: {NEPAL_VISA.filter((v) => v.days !== visa.days).map((v) => `${v.days} days for US$${v.fee}`).join(", ")}.
                    Indian citizens don&apos;t need a visa.
                  </p>
                </dd>
              </div>
            )}
          </dl>
        </div>
      </section>

      {/* ══ PACKING ══ */}
      <section className={`tp-section${tint("packing")}`} id="packing">
        <div className="container-default">
          <div className="tp-head tp-head-row">
            <div>
              <h2 className="display-sm tp-h2">Packing list</h2>
            </div>
            <Link href="/prepare" className="tp-head-link">Full preparation guide</Link>
          </div>
          <PackingList trekId={t.id} slug={trekSlug(t)} groups={packing} provided={providedGearFor(t)} />
          {!partner && (
            <aside className="tp-luggage" aria-label="Luggage tip">
              <Icon name="info" size="1.35rem" />
              <p>
                <strong>{LUGGAGE.title}</strong> {LUGGAGE.text}
              </p>
            </aside>
          )}
        </div>
      </section>

      {/* ══ FAQS ══ */}
      {faqs.length > 0 && (
        <section className={`tp-section${tint("faqs")}`} id="faqs">
          <div className="container-default tp-narrow">
            <h2 className="display-sm tp-h2">FAQs</h2>
            <div className="tp-faqs">
              {faqs.map((f, i) => (
                <details key={i} className="tp-faq">
                  <summary><UnitText text={f.q} /></summary>
                  <p><FaqAnswer text={f.a} /></p>
                </details>
              ))}
            </div>
            <p className="tp-note">
              Didn&apos;t find your answer? <a href={ask} target="_blank" rel="noopener noreferrer">Ask us on WhatsApp</a>.
            </p>
          </div>
        </section>
      )}

      {/* ══ CTA ══ */}
      <section className="tp-section" id="tp-final">
        <div className="container-default">
          <div className="tp-cta">
            {t.hero?.src && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={t.hero.src} alt="" aria-hidden="true" loading="lazy" />
            )}
            <div className="tp-cta-body">
              <h2 className="display-sm">Book {t.title}</h2>
              <p>
                Pick your dates and hold your place with a 50% deposit. Not sure yet? We&apos;re happy to
                talk it through.
              </p>
              <div className="tp-cta-buttons">
                <Link href={bookHref} className="btn btn-primary btn-lg">Book this trek</Link>
                <a href={ask} className="btn btn-secondary btn-lg" target="_blank" rel="noopener noreferrer">Ask us a question</a>
              </div>
            </div>
          </div>
        </div>
      </section>
      </div>

      {/* ══ SIMILAR TREKS ══ */}
      {similar.length > 0 && (
        <section className="tp-section tp-section-tint" id="similar" aria-labelledby="similar-title">
          <div className="container-default">
            <h2 className="display-sm tp-h2" id="similar-title">Similar treks</h2>
            <ul className="tp-similar">
              {similar.map((o) => {
                return (
                  <li key={o.id}>
                    <Link href={trekHref(o)} className="tp-similar-card">
                      <div className="tp-similar-img">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={trekImageSrc(o)} alt="" loading="lazy" />
                        <DifficultyBadge level={o.difficulty} />
                      </div>
                      <div className="tp-similar-body">
                        <h3>{o.title}</h3>
                        <p className="tp-similar-meta">
                          {o.days} days, up to <UnitAlt m={o.maxAlt} />
                        </p>
                        <p className="tp-similar-price">
                          {o.price ? <>From <strong>{priceLabel(o)}</strong> USD</> : <strong>Ask for a quote</strong>}
                        </p>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
            <p className="tp-note"><Link href="/treks">See all treks</Link></p>
          </div>
        </section>
      )}

      <MobileBookBar price={priceLabel(t)} bookHref={bookHref} askHref={ask} />
      <SubnavSpy />
    </UnitsProvider>
  );
}

/** "[text](href)" → link, so FAQ answers can point to other parts of the page. */
const LINK_RE = /\[([^\]]+)\]\(([^)\s]+)\)/g;

function stripLinks(text: string): string {
  return text.replace(LINK_RE, "$1");
}

function FaqAnswer({ text }: { text: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK_RE)) {
    const [whole, label, href] = m;
    const at = m.index ?? 0;
    if (at > last) parts.push(<UnitText key={`t${at}`} text={text.slice(last, at)} />);
    parts.push(
      href.startsWith("/") && !href.includes("packing-list") ? (
        <Link key={`l${at}`} href={href}>{label}</Link>
      ) : (
        <a key={`l${at}`} href={href}>{label}</a>
      )
    );
    last = at + whole.length;
  }
  if (last < text.length) parts.push(<UnitText key="end" text={text.slice(last)} />);
  return <>{parts}</>;
}

/** Numbers for "How hard is it?", worked out from the itinerary. */
function effortStats(t: Trek) {
  // Walking hours only: drives and flights don't count (see walkHours).
  let longest = "";
  let longestDay = 0;
  let longestMax = 0;
  for (const day of t.itinerary) {
    const h = walkHours(day.duration);
    if (h && h.hi > longestMax) {
      longestMax = h.hi;
      longest = hoursLabel(h);
      longestDay = day.day;
    }
  }
  const sleeps = t.itinerary.map((x) => x.sleepAlt);
  const highNights = sleeps.filter((a) => typeof a === "number" && a >= 4000).length;
  let gain = 0;
  let gainDay = 0;
  t.itinerary.forEach((x, i) => {
    const prev = t.itinerary[i - 1]?.sleepAlt;
    // Skip days with a drive or flight: the road or plane does part of the climbing.
    if (/\b(drive|jeep|bus|flight)\b/i.test(x.duration)) return;
    if (typeof x.sleepAlt === "number" && typeof prev === "number" && x.sleepAlt - prev > gain) {
      gain = x.sleepAlt - prev;
      gainDay = x.day;
    }
  });
  return { longest, longestDay, highNights, gain, gainDay };
}

/** An icon for each safety note, by what it's about. */
function safetyIcon(note: string): IconName {
  if (/flight|lukla/i.test(note)) return "plane";
  if (/sickness|symptom/i.test(note)) return "warning";
  if (/higher than|gain|drink/i.test(note)) return "mountain";
  if (/cold|temperature/i.test(note)) return "snowflake";
  return "checkcircle";
}
