"use client";

import "./treks-browser.css";
import { useMemo } from "react";
import { CLASSICS, browseItems, sortItems } from "@/lib/trekBrowse";
import { TrekCard } from "./TreksBrowser";

/**
 * The treks of one region as the same cards used on /treks: our classics first (in our order),
 * then the rest easiest first. Needs a UnitsProvider above it (the region page has one).
 */
export default function RegionTreks({ regionId, regionName }: { regionId: string; regionName: string }) {
  const list = useMemo(() => sortItems(browseItems().filter((it) => it.region === regionId), "region"), [regionId]);
  // Classics in our own order (Everest Base Camp first), the rest easiest first.
  const classicOrder = [...CLASSICS];
  const classics = list.filter((it) => it.classic).sort((a, b) => classicOrder.indexOf(a.id) - classicOrder.indexOf(b.id));
  const others = list.filter((it) => !it.classic);

  if (!classics.length || !others.length) {
    return (
      <ul className="tb-grid">
        {list.map((it) => (
          <TrekCard key={it.id} it={it} showRegion={false} />
        ))}
      </ul>
    );
  }
  return (
    <>
      <div className="region-group">
        <h3 className="region-group-title">Classic treks</h3>
        <p className="region-group-lead">The routes most people come to the {regionName} for.</p>
        <ul className="tb-grid">
          {classics.map((it) => (
            <TrekCard key={it.id} it={it} showRegion={false} />
          ))}
        </ul>
      </div>
      <div className="region-group">
        <h3 className="region-group-title">More treks in the {regionName}</h3>
        <p className="region-group-lead">Shorter trips, quieter trails and summit climbs, from easiest to hardest.</p>
        <ul className="tb-grid">
          {others.map((it) => (
            <TrekCard key={it.id} it={it} showRegion={false} />
          ))}
        </ul>
      </div>
    </>
  );
}
