"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Trek } from "@/data/treks/types";
import type { TrekRoute } from "@/data/treks/routes";
import { UnitsToggle, useUnits } from "@/lib/units";
import { hoursLabel, walkHours } from "@/lib/walking";
import DaySheet from "./DaySheet";
import AltitudeChart from "./AltitudeChart";
import RouteMap from "./RouteMap";

/**
 * Phone day panel (DaySheet): tried Dec 2026 and switched off. Locking the page and
 * squeezing the map above the panel felt clunky. Phones use the expanding list instead,
 * with "Next day" and "See on map" buttons. Set to true to try the panel again.
 */
const PHONE_DAY_PANEL = false;

/** True on phones and small tablets. */
function useIsPhone() {
  const [phone, setPhone] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(max-width: 900px)");
    const update = () => setPhone(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);
  return phone;
}

/**
 * Trek page "Itinerary & map" section: itinerary accordion + 3D route map + altitude chart,
 * all following the same selected day.
 */
export default function ItineraryExplorer({ trek: t, route }: { trek: Trek; route: TrekRoute | null }) {
  const { units, alt, text } = useUnits();
  const [activeDay, setActiveDay] = useState<number | null>(null);
  const [open, setOpen] = useState<Set<number>>(new Set());
  const items = useRef<Record<number, HTMLDivElement | null>>({});
  const allOpen = open.size === t.itinerary.length;
  const hasChart = t.itinerary.filter((x) => typeof x.sleepAlt === "number").length > 1;

  const isPhone = useIsPhone();
  const usePanel = isPhone && PHONE_DAY_PANEL;
  const [sheetOpen, setSheetOpen] = useState(false);
  const [mapInset, setMapInset] = useState(0);
  const mapBox = useRef<HTMLDivElement>(null);
  const bookHref = `/book?trek=${encodeURIComponent(t.id)}`;

  // Phones: open the day panel and bring the map into the space above it, so the map can
  // fly to each day while you read. The map is told how much of it the panel covers.
  const openSheet = useCallback(
    (day: number) => {
      setActiveDay(day);
      if (!sheetOpen && mapBox.current) {
        const header = document.querySelector(".tp-subnav")?.getBoundingClientRect().bottom ?? 120;
        const box = mapBox.current.getBoundingClientRect();
        const sheetH = window.innerHeight * 0.6;
        const visible = window.innerHeight - sheetH - header - 8;
        // Extra 50px so the pin (which sits above its point) isn't tucked under the panel's edge.
        setMapInset(Math.max(0, Math.min(box.height - 90, box.height - visible + 50)));
        window.scrollTo({ top: window.scrollY + box.top - header - 8, behavior: "smooth" });
      }
      setSheetOpen(true);
      document.documentElement.classList.add("ds-open");
    },
    [sheetOpen]
  );

  const closeSheet = useCallback(() => {
    setSheetOpen(false);
    setMapInset(0);
    document.documentElement.classList.remove("ds-open");
    // Back to the list, at the day you were last reading.
    const row = activeDay != null ? items.current[activeDay] : null;
    if (row) {
      row.scrollIntoView({ block: "center", behavior: "smooth" });
      row.querySelector<HTMLButtonElement>(".itin-btn")?.focus({ preventScroll: true });
    }
  }, [activeDay]);

  // Leaving phone size (rotating a tablet, resizing) closes the panel.
  useEffect(() => {
    if (!usePanel && sheetOpen) closeSheet();
  }, [usePanel, sheetOpen, closeSheet]);
  useEffect(() => () => document.documentElement.classList.remove("ds-open"), []);

  /** Bring a day's row to the top of the screen (just under the sticky bars). */
  const scrollRowToTop = (day: number) =>
    requestAnimationFrame(() => items.current[day]?.scrollIntoView({ block: "start", behavior: "smooth" }));

  const select = (day: number, scroll: boolean) => {
    if (usePanel) return openSheet(day);
    setActiveDay(day);
    setOpen((prev) => new Set(prev).add(day));
    if (scroll) {
      if (isPhone) scrollRowToTop(day);
      else items.current[day]?.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  };

  /** "Next day": close this day, open the next one and bring it to the top. */
  const goToDay = (from: number, to: number) => {
    setActiveDay(to);
    setOpen((prev) => {
      const next = new Set(prev);
      next.delete(from);
      next.add(to);
      return next;
    });
    scrollRowToTop(to);
  };

  /** Phones: scroll up to the map, which has already flown to this day. */
  const seeOnMap = (day: number) => {
    setActiveDay(day);
    mapBox.current?.scrollIntoView({ block: "start", behavior: "smooth" });
  };

  const toggle = (day: number) => {
    if (usePanel) return openSheet(day);
    if (open.has(day)) {
      setOpen((prev) => {
        const next = new Set(prev);
        next.delete(day);
        return next;
      });
    } else select(day, false);
  };

  return (
    <div className={`ie-grid${route ? "" : " ie-grid-single"}`}>
      <div className="ie-list">
        <div className="itin-toolbar">
          <p className="ie-hint">
            {usePanel
              ? route
                ? "Tap a day to read it and see it on the map."
                : "Tap a day for the details."
              : route
                ? "Choose a day to see it on the map."
                : "Open a day for the details."}
          </p>
          <div className="itin-tools">
            <UnitsToggle />
            <button
              type="button"
              className="itin-toggle"
              aria-pressed={allOpen}
              onClick={() => setOpen(allOpen ? new Set() : new Set(t.itinerary.map((x) => x.day)))}
            >
              {allOpen ? "Collapse all" : "Expand all"}
            </button>
          </div>
        </div>
        <div className="itin-list">
          {t.itinerary.map((day) => {
            const pid = `day-${day.day}`;
            const nextDay = t.itinerary[t.itinerary.indexOf(day) + 1];
            const isOpen = open.has(day.day);
            const facts: [string, string][] = [["Activity", day.duration]];
            if (day.distanceKm && day.distanceKm.toLowerCase() !== "none") facts.push(["Distance", text(day.distanceKm)]);
            if (typeof day.sleepAlt === "number") facts.push(["Sleep at", alt(day.sleepAlt)]);
            facts.push(["Meals", day.meals], ["Stay", day.stay]);
            return (
              <div
                className={`itin-item${isOpen ? " open" : ""}${activeDay === day.day ? " ie-active" : ""}`}
                key={day.day}
                ref={(el) => {
                  items.current[day.day] = el;
                }}
              >
                <h3 className="itin-h">
                  <button
                    type="button"
                    className="itin-btn"
                    id={`${pid}-btn`}
                    aria-expanded={usePanel ? sheetOpen && activeDay === day.day : isOpen}
                    aria-controls={usePanel ? "day-sheet" : pid}
                    onClick={() => toggle(day.day)}
                  >
                    <span className="itin-day">Day {day.day}</span>
                    <span className="itin-title">
                      {text(day.title)}
                      <span className="itin-sub">{(() => {
                        const h = walkHours(day.duration);
                        const flight = /flight/i.test(day.duration);
                        if (/\b(drive|jeep|bus|transfer)\b/i.test(day.duration)) return day.duration.replace(/\b(trek|hike)\b/g, "walking");
                        return h ? `${flight ? "Flight, then " : ""}${hoursLabel(h)} walking` : flight ? "Flight" : day.duration;
                      })()}</span>
                    </span>
                    <span className="itin-chips">
                      {typeof day.sleepAlt === "number" && <span className="itin-chip"><span className="sr-only">Sleep at </span>{alt(day.sleepAlt)}</span>}
                    </span>
                    <span className="itin-chev" aria-hidden="true" />
                  </button>
                </h3>
                <div className="itin-panel" id={pid} role="region" aria-labelledby={`${pid}-btn`} hidden={!isOpen}>
                  <dl className="itin-facts">
                    {facts.map(([k, v]) => (
                      <div key={k}>
                        <dt>{k}</dt>
                        <dd>{v}</dd>
                      </div>
                    ))}
                  </dl>
                  <p className="itin-desc">{text(day.description)}</p>
                  <div className="itin-panel-actions">
                    {route && (
                      <button type="button" className="itin-action itin-action-map" onClick={() => seeOnMap(day.day)}>
                        See on map
                      </button>
                    )}
                    {nextDay && (
                      <button type="button" className="itin-action itin-action-next" onClick={() => goToDay(day.day, nextDay.day)}>
                        Next: Day {nextDay.day} ›
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="ie-side">
        {route && (
          <div className="ie-map" ref={mapBox}>
            <RouteMap
              route={route}
              formatAlt={alt}
              activeDay={activeDay}
              onSelectDay={(d) => select(d, true)}
              poster={t.hero?.src}
              bottomInset={mapInset}
            />
          </div>
        )}
        {hasChart && (
          <div className="ie-chart">
            <div className="ie-chart-head">
              <span>Where you sleep each night</span>
              {activeDay != null && <span className="ie-chart-day">Day {activeDay}</span>}
            </div>
            <div className="alt-wrap" tabIndex={0} role="region" aria-label="Altitude chart, scrolls sideways">
              <AltitudeChart trek={t} activeDay={activeDay} onSelectDay={(d) => select(d, true)} units={units} />
            </div>
          </div>
        )}
      </div>
      {usePanel && activeDay != null && (
        <DaySheet trek={t} day={activeDay} open={sheetOpen} bookHref={bookHref} onGo={openSheet} onClose={closeSheet} />
      )}
    </div>
  );
}
