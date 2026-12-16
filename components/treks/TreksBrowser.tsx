"use client";

import "./treks-browser.css";
import Link from "next/link";
import dynamic from "next/dynamic";
import { useCallback, useEffect, useId, useMemo, useRef, useState, type ReactNode } from "react";
import DifficultyBadge from "@/components/DifficultyBadge";
import TrekModal from "@/components/trek/TrekModal";
import Icon from "@/components/Icon";
import { REGION_LIST } from "@/data/treks";
import type { Difficulty } from "@/data/treks/types";
import { DIFFICULTY, getTrek, hasTrekPage, num, trekPath } from "@/lib/treks";
import { UnitAlt, UnitText, UnitsProvider, UnitsToggle } from "@/lib/units";
import { WHATSAPP_URL } from "@/lib/contact";
import { REGION_PAGES_LIVE, regionGuideName, regionPath } from "@/lib/regions";
import {
  EMPTY_STATE,
  INTERESTS,
  LENGTHS,
  LEVELS,
  SORTS,
  activeCount,
  browseItems,
  matches,
  optionCounts,
  paramsFromState,
  sortItems,
  stateFromParams,
  type BrowseItem,
  type BrowseState,
  type InterestKey,
  type LengthKey,
  type SortKey,
} from "@/lib/trekBrowse";

type Group = "region" | "level" | "length" | "interest";

// The region map loads MapLibre, so it's only fetched when someone opens it.
const RegionsOverviewMap = dynamic(() => import("./RegionsOverviewMap"), {
  ssr: false,
  loading: () => <div className="rom" aria-hidden="true" />,
});
type Counts = ReturnType<typeof optionCounts>;

/* ── Small pieces ──────────────────────────────────────────────────────── */

function Check({ checked, disabled, onChange, children, count }: { checked: boolean; disabled?: boolean; onChange: () => void; children: ReactNode; count: number }) {
  return (
    <label className={`tb-check${disabled ? " is-disabled" : ""}`}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={onChange} />
      <span className="tb-check-label">{children}</span>
      <span className="tb-check-count">{count}</span>
    </label>
  );
}

/** The four filter groups as checkbox lists. Used in the desktop dropdowns and the phone panel. */
function GroupOptions({ group, s, counts, toggle }: { group: Group; s: BrowseState; counts: Counts; toggle: (g: Group, v: string) => void }) {
  const [showScale, setShowScale] = useState(false);
  const scaleId = useId();
  if (group === "region")
    return (
      <>
        {REGION_LIST.map((r) => {
          const on = s.region.includes(r.id);
          return (
            <Check key={r.id} checked={on} disabled={!on && !counts.region[r.id]} count={counts.region[r.id]} onChange={() => toggle("region", r.id)}>
              {r.name}
            </Check>
          );
        })}
      </>
    );
  if (group === "level")
    return (
      <>
        {LEVELS.map((l) => {
          const on = s.level.includes(l);
          return (
            <Check key={l} checked={on} disabled={!on && !counts.level[l]} count={counts.level[l]} onChange={() => toggle("level", l)}>
              <DifficultyBadge level={l} size="sm" />
            </Check>
          );
        })}
        <button type="button" className="tb-scale-btn" aria-expanded={showScale} aria-controls={scaleId} onClick={() => setShowScale((v) => !v)}>
          How we rate difficulty
        </button>
        {showScale && (
          <dl className="tb-scale" id={scaleId}>
            {LEVELS.map((l) => (
              <div key={l}>
                <dt>{DIFFICULTY[l].label}</dt>
                <dd>{DIFFICULTY[l].desc}</dd>
              </div>
            ))}
          </dl>
        )}
      </>
    );
  if (group === "length")
    return (
      <>
        {LENGTHS.map((l) => {
          const on = s.length.includes(l.key);
          return (
            <Check key={l.key} checked={on} disabled={!on && !counts.length[l.key]} count={counts.length[l.key]} onChange={() => toggle("length", l.key)}>
              {l.label}
            </Check>
          );
        })}
      </>
    );
  return (
    <>
      {INTERESTS.map((i) => {
        const on = s.interest.includes(i.key);
        return (
          <Check key={i.key} checked={on} disabled={!on && !counts.interest[i.key]} count={counts.interest[i.key]} onChange={() => toggle("interest", i.key)}>
            {i.label}
          </Check>
        );
      })}
    </>
  );
}

const GROUP_LABEL: Record<Group, string> = { region: "Region", level: "Difficulty", length: "Length", interest: "Interests" };
const GROUPS: Group[] = ["region", "level", "length", "interest"];

/** Desktop dropdown: a button that opens a small panel of checkboxes. */
function FilterMenu({ group, open, setOpen, s, counts, toggle }: { group: Group; open: boolean; setOpen: (g: Group | null) => void; s: BrowseState; counts: Counts; toggle: (g: Group, v: string) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const n = s[group].length;

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(null);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        btn.current?.focus();
      }
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, setOpen]);

  return (
    <div className="tb-menu" ref={ref}>
      <button
        ref={btn}
        type="button"
        className={`tb-menu-btn${n ? " has-value" : ""}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={() => setOpen(open ? null : group)}
      >
        {GROUP_LABEL[group]}
        {n > 0 && <span className="tb-menu-n" aria-label={`${n} selected`}>{n}</span>}
        <Icon name="chevron" size="0.9rem" className="tb-menu-caret" />
      </button>
      {open && (
        <div className="tb-menu-panel" id={panelId} role="group" aria-label={GROUP_LABEL[group]}>
          <GroupOptions group={group} s={s} counts={counts} toggle={toggle} />
        </div>
      )}
    </div>
  );
}

/** One trek. Without onOpen (e.g. on a region page) a trek without its own page links to its /treks pop-up. */
export function TrekCard({ it, onOpen, showRegion }: { it: BrowseItem; onOpen?: (id: string) => void; showRegion: boolean }) {
  const t = getTrek(it.id)!;
  const page = hasTrekPage(t);
  const href = page ? trekPath(t) : `/treks?trek=${encodeURIComponent(it.id)}`;
  return (
    <li className="tb-card">
      <a
        href={href}
        className="tb-card-link"
        onClick={(e) => {
          if (page || !onOpen || e.metaKey || e.ctrlKey || e.shiftKey) return;
          e.preventDefault();
          onOpen(it.id);
        }}
      >
        <div className="tb-card-img">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={it.img} alt="" loading="lazy" decoding="async" style={it.imgPosition ? { objectPosition: it.imgPosition } : undefined} />
          <DifficultyBadge level={it.difficulty} size="sm" />
          {it.classic && <span className="tb-card-classic">Classic</span>}
        </div>
        <div className="tb-card-body">
          {(showRegion || it.partner) && (
            <p className="tb-card-region">
              {showRegion && <span>{it.regionName}</span>}
              {it.partner && <span className="tb-card-partner">Run with a local partner</span>}
            </p>
          )}
          <h3 className="tb-card-title">{it.title}</h3>
          <p className="tb-card-tagline"><UnitText text={it.tagline} /></p>
          <div className="tb-card-foot">
            <span className="tb-card-stats">
              <span><Icon name="calendar" size="0.95rem" /> {it.days} days</span>
              <span><Icon name="mountain" size="0.95rem" /><span className="sr-only">Highest point</span> <UnitAlt m={it.maxAlt} /></span>
            </span>
            <span className="tb-card-price">{it.price ? <>From <strong>${num(it.price)}</strong></> : "Ask for a quote"}</span>
          </div>
        </div>
      </a>
    </li>
  );
}

function RegionHead({ id, count }: { id: string; count: number }) {
  const r = REGION_LIST.find((x) => x.id === id)!;
  const live = REGION_PAGES_LIVE.includes(id);
  return (
    <div className="tb-region-head">
      <div>
        <h2 className="tb-region-title" id={`region-${id}`}>{r.name}</h2>
        <p className="tb-region-meta">
          {count} {count === 1 ? "trek" : "treks"} in {r.country}
          {r.operator === "partner" && <>. Run with a licensed local partner.</>}
        </p>
      </div>
      {live ? (
        <Link href={regionPath(id)} className="tb-region-link">{regionGuideName(id, r.name)}</Link>
      ) : (
        <details className="tb-region-guide">
          <summary>When to go, permits and getting there</summary>
          <dl>
            <div><dt>Best seasons</dt><dd>{r.bestSeasons}</dd></div>
            <div><dt>Permits</dt><dd>{r.permitsSummary}</dd></div>
            <div><dt>Getting there</dt><dd>{r.gettingThere}</dd></div>
            {r.operatorNote && <div><dt>How these trips are run</dt><dd>{r.operatorNote}</dd></div>}
          </dl>
        </details>
      )}
    </div>
  );
}

/* ── Page ──────────────────────────────────────────────────────────────── */

export default function TreksBrowser() {
  return (
    <UnitsProvider>
      <Browser />
    </UnitsProvider>
  );
}

function Browser() {
  const items = useMemo(() => browseItems(), []);
  const [s, setS] = useState<BrowseState>(EMPTY_STATE);
  const [ready, setReady] = useState(false);
  const [openMenu, setOpenMenu] = useState<Group | null>(null);
  const [sheet, setSheet] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const sheetBtn = useRef<HTMLButtonElement>(null);
  const mapBtn = useRef<HTMLButtonElement>(null);
  const mapPanel = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  // Read filters (and a ?trek= pop-up) from the address bar once, after the first render.
  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    setS(stateFromParams(p));
    const trek = p.get("trek");
    if (trek && getTrek(trek)) setOpenId(trek);
    setReady(true);
  }, []);

  // Keep the address bar in step, so back, refresh and shared links keep the filters.
  useEffect(() => {
    if (!ready) return;
    const keep = new URLSearchParams(window.location.search);
    ["q", "region", "level", "length", "interest", "sort"].forEach((k) => keep.delete(k));
    const qs = paramsFromState(s, keep);
    window.history.replaceState(null, "", window.location.pathname + qs + window.location.hash);
  }, [s, ready]);

  const setTrekParam = (id: string | null) => {
    const u = new URL(window.location.href);
    if (id) u.searchParams.set("trek", id);
    else u.searchParams.delete("trek");
    window.history.replaceState(null, "", u.pathname + u.search + u.hash);
  };
  const openTrek = (id: string) => {
    setOpenId(id);
    setTrekParam(id);
  };
  const closeTrek = () => {
    setOpenId(null);
    setTrekParam(null);
  };

  const toggle = useCallback((g: Group, v: string) => {
    setS((prev) => {
      const cur = prev[g] as string[];
      const next = cur.includes(v) ? cur.filter((x) => x !== v) : [...cur, v];
      return { ...prev, [g]: next } as BrowseState;
    });
  }, []);
  const clearAll = () => setS((prev) => ({ ...EMPTY_STATE, sort: prev.sort }));

  const shown = useMemo(() => sortItems(items.filter((it) => matches(it, s)), s.sort), [items, s]);
  const counts = useMemo(() => optionCounts(items, s), [items, s]);
  const applied = activeCount(s);

  // Group by region only for the default sort.
  const sections = useMemo(() => {
    if (s.sort !== "region") return null;
    const out: { id: string; list: BrowseItem[] }[] = [];
    for (const it of shown) {
      const last = out[out.length - 1];
      if (last && last.id === it.region) last.list.push(it);
      else out.push({ id: it.region, list: [it] });
    }
    return out;
  }, [shown, s.sort]);

  // When the list isn't grouped by region, still point to the pages of any regions picked in the filter.
  const guideLinks = useMemo(
    () =>
      s.region
        .filter((id) => REGION_PAGES_LIVE.includes(id))
        .map((id) => ({ id, label: regionGuideName(id, REGION_LIST.find((r) => r.id === id)?.name ?? id) })),
    [s.region],
  );

  // Phone filter panel: focus it on open, close on Escape, give focus back to the button.
  useEffect(() => {
    if (!sheet) return;
    sheetRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSheet(false);
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      sheetBtn.current?.focus();
    };
  }, [sheet]);

  // Close the map and jump to the top of the (now filtered) list, just under the sticky bar.
  const showResults = () => {
    setShowMap(false);
    const top = resultsRef.current?.getBoundingClientRect().top;
    if (top != null && top < 0) {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: window.scrollY + top - 190, behavior: reduce ? "auto" : "smooth" });
    }
  };

  // Map panel: move focus into it when it opens, close on Escape, give focus back to the button.
  useEffect(() => {
    if (!showMap) return;
    mapPanel.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowMap(false);
    };
    // Clicking anywhere outside the map (except the Map button, which toggles it) closes it,
    // like the filter dropdowns.
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (mapPanel.current?.contains(t) || mapBtn.current?.contains(t)) return;
      setShowMap(false);
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onDown);
      mapBtn.current?.focus({ preventScroll: true });
    };
  }, [showMap]);

  const chips: { g: Group; v: string; label: string }[] = [
    ...s.region.map((v) => ({ g: "region" as Group, v, label: REGION_LIST.find((r) => r.id === v)?.name ?? v })),
    ...s.level.map((v) => ({ g: "level" as Group, v, label: DIFFICULTY[v as Difficulty].label })),
    ...s.length.map((v) => ({ g: "length" as Group, v, label: LENGTHS.find((l) => l.key === (v as LengthKey))!.label })),
    ...s.interest.map((v) => ({ g: "interest" as Group, v, label: INTERESTS.find((i) => i.key === (v as InterestKey))!.label })),
  ];

  if (s.classics) chips.unshift({ g: "classics" as Group, v: "1", label: "Classics" });

  const countText = shown.length === items.length ? `All ${items.length} treks` : `${shown.length} of ${items.length} treks`;

  return (
    <section className="tb" aria-label="Find a trek">
      {/* ── Toolbar ── */}
      <div className="tb-bar">
        <div className="tb-bar-inner">
          <div className="tb-search" role="search">
            <label htmlFor="tb-q" className="sr-only">Search treks</label>
            <Icon name="search" size="1.05rem" className="tb-search-icon" />
            <input
              id="tb-q"
              type="search"
              placeholder="Search treks or places"
              value={s.q}
              autoComplete="off"
              onChange={(e) => setS((p) => ({ ...p, q: e.target.value }))}
            />
          </div>

          <div className="tb-menus">
            <button
              type="button"
              className={`tb-toggle${s.classics ? " is-on" : ""}`}
              aria-pressed={s.classics}
              onClick={() => setS((p) => ({ ...p, classics: !p.classics }))}
            >
              Classics
            </button>
            {GROUPS.map((g) => (
              <FilterMenu key={g} group={g} open={openMenu === g} setOpen={setOpenMenu} s={s} counts={counts} toggle={toggle} />
            ))}
          </div>

          <button
            ref={mapBtn}
            type="button"
            className={`tb-map-btn${showMap ? " is-on" : ""}`}
            aria-expanded={showMap}
            aria-controls="tb-map-panel"
            onClick={() => setShowMap((v) => !v)}
          >
            <Icon name="pin" size="1rem" /> Map
          </button>

          <button ref={sheetBtn} type="button" className="tb-sheet-btn" aria-expanded={sheet} onClick={() => setSheet(true)}>
            <Icon name="sliders" size="1rem" /> Filters{applied > 0 && <span className="tb-menu-n">{applied}</span>}
          </button>

          <label className={`tb-sort${s.sort !== "region" ? " is-set" : ""}`}>
            <span className="tb-sort-label">
              <svg className="tb-sort-icon" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 4v16M3.5 16.5 7 20l3.5-3.5M17 20V4m-3.5 3.5L17 4l3.5 3.5" />
              </svg>
              Sort
            </span>
            <select value={s.sort} onChange={(e) => setS((p) => ({ ...p, sort: e.target.value as SortKey }))}>
              {SORTS.map((o) => (
                <option key={o.key} value={o.key}>{o.label}</option>
              ))}
            </select>
          </label>
        </div>

        <div className="tb-status">
          <p className="tb-count" aria-live="polite">
            {countText}
            {s.sort !== "region" && (
              <span className="tb-count-sort">, {SORTS.find((o) => o.key === s.sort)?.label.toLowerCase()}</span>
            )}
          </p>
          <div className="tb-units">
            <span aria-hidden="true">Units</span>
            <UnitsToggle />
          </div>
          {chips.length > 0 && (
            <ul className="tb-chips" aria-label="Applied filters">
              {chips.map((c) => (
                <li key={c.g + c.v}>
                  <button
                    type="button"
                    className="tb-chip"
                    onClick={() => ((c.g as string) === "classics" ? setS((p) => ({ ...p, classics: false })) : toggle(c.g, c.v))}
                    aria-label={`Remove filter: ${c.label}`}
                  >
                    {c.label}
                    <span aria-hidden="true" className="tb-chip-x">×</span>
                  </button>
                </li>
              ))}
              <li>
                <button type="button" className="tb-clear" onClick={clearAll}>Clear all</button>
              </li>
            </ul>
          )}
        </div>

        {/* Region map: opens from the bar, so it appears wherever you are on the page. */}
        {showMap && (
          <div className="tb-map-panel" id="tb-map-panel" ref={mapPanel} tabIndex={-1} role="region" aria-label="Map of regions">
            <div className="tb-map-panel-inner">
              <div className="tb-map-panel-head">
                <p>
                  <strong>Pick a region on the map</strong> to filter the treks. Pick again to remove it.
                </p>
                <div className="tb-map-panel-actions">
                  <button type="button" className="btn btn-dark btn-sm" onClick={showResults}>
                    Show {shown.length} {shown.length === 1 ? "trek" : "treks"}
                  </button>
                  <button type="button" className="tb-map-close" onClick={() => setShowMap(false)} aria-label="Close map">
                    <Icon name="close" size="1.1rem" />
                  </button>
                </div>
              </div>
              <RegionsOverviewMap counts={counts.region} selected={s.region} onToggle={(id) => toggle("region", id)} />
            </div>
          </div>
        )}
      </div>

      {/* ── Results ── */}
      <div className="tb-results container-default" ref={resultsRef}>

        {shown.length === 0 ? (
          <div className="tb-empty">
            <h2>No treks match {s.q.trim() ? <>&ldquo;{s.q.trim()}&rdquo;</> : "all of those filters"}</h2>
            <p>Try removing a filter, or tell us what you have in mind and we&apos;ll suggest a route.</p>
            <div className="tb-empty-actions">
              <button type="button" className="btn btn-dark" onClick={() => setS((p) => ({ ...EMPTY_STATE, sort: p.sort }))}>Show all treks</button>
              <a href={WHATSAPP_URL} className="tb-btn-ghost" target="_blank" rel="noopener noreferrer">Ask us on WhatsApp</a>
            </div>
          </div>
        ) : sections ? (
          sections.map((sec) => (
            <section className="tb-region" key={sec.id} aria-labelledby={`region-${sec.id}`}>
              <RegionHead id={sec.id} count={sec.list.length} />
              <ul className="tb-grid">
                {sec.list.map((it) => <TrekCard key={it.id} it={it} onOpen={openTrek} showRegion={false} />)}
              </ul>
            </section>
          ))
        ) : (
          <>
            {guideLinks.length > 0 && (
              <p className="tb-region-note">
                See the{" "}
                {guideLinks.map((g, i) => (
                  <span key={g.id}>
                    {i > 0 && (i === guideLinks.length - 1 ? " and " : ", ")}
                    <Link href={regionPath(g.id)}>{g.label}</Link>
                  </span>
                ))}{" "}
                for when to go, permits, getting there and a map of every route.
              </p>
            )}
            <ul className="tb-grid">
              {shown.map((it) => <TrekCard key={it.id} it={it} onOpen={openTrek} showRegion />)}
            </ul>
          </>
        )}

        <aside className="tb-custom">
          <div>
            <h2>Don&apos;t see the trek you want?</h2>
            <p>We plan private treks in any of these regions, around your dates, pace and goals.</p>
          </div>
          <div className="tb-custom-actions">
            <Link href="/book?trek=custom" className="btn btn-primary">Plan a custom trek</Link>
            <a href={WHATSAPP_URL} className="tb-btn-ghost" target="_blank" rel="noopener noreferrer">Ask us a question</a>
          </div>
        </aside>
      </div>

      {/* ── Phone filter panel ── */}
      {sheet && (
        <div className="tb-sheet-wrap" onClick={(e) => e.target === e.currentTarget && setSheet(false)}>
          <div className="tb-sheet" role="dialog" aria-modal="true" aria-labelledby="tb-sheet-title" tabIndex={-1} ref={sheetRef}>
            <div className="tb-sheet-head">
              <h2 id="tb-sheet-title">Filters</h2>
              <button type="button" className="tb-sheet-close" onClick={() => setSheet(false)} aria-label="Close filters">×</button>
            </div>
            <div className="tb-sheet-body">
              <label className="tb-check tb-check-classics">
                <input type="checkbox" checked={s.classics} onChange={() => setS((p) => ({ ...p, classics: !p.classics }))} />
                <span className="tb-check-label">Classics only</span>
                <span className="tb-check-count">{items.filter((it) => it.classic && matches(it, { ...s, classics: false })).length}</span>
              </label>
              {GROUPS.map((g) => (
                <fieldset key={g} className="tb-sheet-group">
                  <legend>{GROUP_LABEL[g]}</legend>
                  <GroupOptions group={g} s={s} counts={counts} toggle={toggle} />
                </fieldset>
              ))}
            </div>
            <div className="tb-sheet-foot">
              <button type="button" className="tb-clear" onClick={clearAll} disabled={!applied}>Clear all</button>
              <button type="button" className="btn btn-primary" onClick={() => setSheet(false)}>
                Show {shown.length} {shown.length === 1 ? "trek" : "treks"}
              </button>
            </div>
          </div>
        </div>
      )}

      <TrekModal trek={openId ? getTrek(openId) : null} onClose={closeTrek} />
    </section>
  );
}
