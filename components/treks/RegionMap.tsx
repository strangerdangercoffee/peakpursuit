"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "./region-map.css";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Map as MLMap, StyleSpecification } from "maplibre-gl";
import DifficultyBadge from "@/components/DifficultyBadge";
import { applyLook, baseMapStyle, initialLook, patchTerrainLookup } from "@/components/trek/RouteMap";
import type { Difficulty } from "@/data/treks/types";
import { trekLine, type RegionMapData } from "@/data/treks/regionRoutes";

/*
 * Every trek in a region on one 3D map (same satellite/relief look as the trek-page map).
 * Pick a trek in the list (or click its line) to highlight it and fit the map to it.
 * Loads only when it's about to scroll into view.
 */

export interface RegionMapTrek {
  id: string;
  title: string;
  days: number;
  difficulty: Difficulty;
  href: string;
  classic?: boolean;
}

const VIEW = { pitch: 48, bearing: 0 };
const MARIGOLD = "#FFC85C";

export default function RegionMap({ data, treks, poster }: { data: RegionMapData; treks: RegionMapTrek[]; poster?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const labels = useRef<Record<string, HTMLSpanElement>>({});
  const listRef = useRef<HTMLUListElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [selected, setSelected] = useState<string | null>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  const shown = hovered ?? selected;
  const selectedTrek = treks.find((t) => t.id === selected) ?? null;

  const lines = useMemo(
    () => ({
      type: "FeatureCollection" as const,
      features: treks
        .filter((t) => data.paths[t.id])
        .map((t) => ({ type: "Feature" as const, properties: { id: t.id }, geometry: { type: "LineString" as const, coordinates: trekLine(data, t.id) } })),
    }),
    [data, treks]
  );

  // Load the map only when it's close to the screen.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver((es) => es.some((e) => e.isIntersecting) && (setNear(true), io.disconnect()), { rootMargin: "400px 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const fitTo = useCallback(
    (coords: [number, number][], animate: boolean) => {
      const map = mapRef.current;
      if (!map || !coords.length) return;
      const lngs = coords.map((c) => c[0]);
      const lats = coords.map((c) => c[1]);
      const wide = (mapEl.current?.clientWidth ?? 0) > 760;
      const cam = map.cameraForBounds(
        [
          [Math.min(...lngs), Math.min(...lats)],
          [Math.max(...lngs), Math.max(...lats)],
        ],
        { padding: { top: 60, bottom: 60, left: wide ? 320 : 30, right: 60 }, bearing: VIEW.bearing }
      );
      if (!cam) return;
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const target = { center: cam.center, zoom: Math.min(cam.zoom ?? 11, 12.4), pitch: VIEW.pitch, bearing: VIEW.bearing };
      if (animate && !reduce) map.flyTo({ ...target, duration: 1400 });
      else map.jumpTo(target);
    },
    []
  );

  const overviewCoords = useMemo<[number, number][]>(() => [data.overview[0], data.overview[1]], [data]);

  // Create the map.
  useEffect(() => {
    if (!near || mapRef.current || !mapEl.current) return;
    let cancelled = false;
    let created: MLMap | null = null;
    setStatus("loading");
    import("maplibre-gl")
      .then((mod) => {
        if (cancelled || !mapEl.current) return;
        const ml = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod;
        const look = initialLook();
        const sources: StyleSpecification["sources"] = { treks: { type: "geojson", data: lines } };
        const layers: StyleSpecification["layers"] = [
          { id: "treks-casing", type: "line", source: "treks", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#10355A", "line-width": 5, "line-opacity": 0.35 } },
          { id: "treks-line", type: "line", source: "treks", layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#FFFFFF", "line-width": 2.5, "line-opacity": 0.85 } },
          { id: "trek-hi-casing", type: "line", source: "treks", filter: ["==", ["get", "id"], ""], layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": "#FFFFFF", "line-width": 9 } },
          { id: "trek-hi", type: "line", source: "treks", filter: ["==", ["get", "id"], ""], layout: { "line-join": "round", "line-cap": "round" }, paint: { "line-color": MARIGOLD, "line-width": 5 } },
        ];
        let map: MLMap;
        try {
          map = new ml.Map({
            container: mapEl.current,
            style: baseMapStyle(look, sources, layers),
            center: [(data.overview[0][0] + data.overview[1][0]) / 2, (data.overview[0][1] + data.overview[1][1]) / 2],
            zoom: 10,
            pitch: VIEW.pitch,
            bearing: VIEW.bearing,
            maxPitch: 75,
            cooperativeGestures: true,
            attributionControl: { compact: true },
          });
        } catch {
          setStatus("error");
          return;
        }
        mapRef.current = map;
        created = map;
        map.addControl(new ml.NavigationControl({ visualizePitch: true }), "top-right");
        map.addControl(new ml.FullscreenControl(), "top-right");

        // Place-name labels, positioned by hand so they sit on the 3D terrain.
        const layer = document.createElement("div");
        layer.className = "rgm-labels";
        map.getCanvasContainer().appendChild(layer);
        // When labels overlap, the most useful ones win: the big destinations, then passes and summits.
        const PRIORITY = data.labelPriority ?? [];
        const rank = (k: string, kind?: string) => (PRIORITY.includes(k) ? PRIORITY.indexOf(k) : kind === "pass" || kind === "summit" ? 20 : 30);
        const labelled = Object.entries(data.places)
          .filter(([, p]) => p.label)
          .sort(([a, pa], [b, pb]) => rank(a, pa.kind) - rank(b, pb.kind));
        for (const [key, p] of labelled) {
          const el = document.createElement("span");
          el.className = `rgm-label rgm-${p.kind ?? "village"}`;
          el.textContent = p.name;
          labels.current[key] = el;
          layer.appendChild(el);
        }
        const place = () => {
          const { width, height } = map.getCanvas().getBoundingClientRect();
          const kept: DOMRect[] = [];
          for (const [key, p] of labelled) {
            const el = labels.current[key];
            const pt = map.project([p.lng, p.lat]);
            const off = pt.x < -60 || pt.y < -30 || pt.x > width + 60 || pt.y > height + 30;
            el.style.transform = `translate(${pt.x.toFixed(1)}px, ${pt.y.toFixed(1)}px) translate(-50%, -130%)`;
            el.style.visibility = off ? "hidden" : "visible";
            if (off) continue;
            el.classList.remove("rgm-hidden");
            const r = el.getBoundingClientRect();
            // A label that runs past the edge of the map reads as a cut-off word ("Island P…"),
            // which is worse than not showing it. Narrow screens hit this often.
            const frame = map.getCanvas().getBoundingClientRect();
            if (r.left < frame.left || r.right > frame.right) {
              el.classList.add("rgm-hidden");
              continue;
            }
            if (kept.some((k) => r.left < k.right && r.right > k.left && r.top < k.bottom && r.bottom > k.top)) el.classList.add("rgm-hidden");
            else kept.push(r);
          }
        };
        map.on("render", place);

        // Click a line to pick that trek.
        map.on("click", (e) => {
          const box: [[number, number], [number, number]] = [
            [e.point.x - 6, e.point.y - 6],
            [e.point.x + 6, e.point.y + 6],
          ];
          const hit = map.queryRenderedFeatures(box, { layers: ["treks-line"] })[0];
          if (hit) setSelected(String(hit.properties?.id));
        });
        map.on("mousemove", (e) => {
          const box: [[number, number], [number, number]] = [
            [e.point.x - 6, e.point.y - 6],
            [e.point.x + 6, e.point.y + 6],
          ];
          map.getCanvas().style.cursor = map.queryRenderedFeatures(box, { layers: ["treks-line"] }).length ? "pointer" : "";
        });

        let satErrors = 0;
        map.on("error", (e) => {
          const src = (e as unknown as { sourceId?: string }).sourceId;
          if (src === "satellite" && ++satErrors === 3) applyLook(map, "relief");
        });
        map.getCanvas().addEventListener("webglcontextlost", () => !cancelled && setStatus("error"));
        map.on("terrain", () => patchTerrainLookup(map));
        map.once("load", () => {
          if (cancelled) return;
          patchTerrainLookup(map);
          fitTo(overviewCoords, false);
          mapEl.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
          setStatus("ready");
        });
      })
      .catch(() => setStatus("error"));
    // Tear down the same map this run made, so a re-run (Safari reloads, React's dev double-run) always builds a fresh one.
    return () => {
      cancelled = true;
      if (created) {
        created.remove();
        if (mapRef.current === created) mapRef.current = null;
        labels.current = {};
        setStatus("idle");
      }
    };
  }, [near, data, lines, fitTo, overviewCoords]);

  // Highlight the trek being pointed at (or picked).
  useEffect(() => {
    const map = mapRef.current;
    if (!map || status !== "ready") return;
    const f: ["==", ["get", string], string] = ["==", ["get", "id"], shown ?? ""];
    map.setFilter("trek-hi", f);
    map.setFilter("trek-hi-casing", f);
    map.setPaintProperty("treks-line", "line-opacity", shown ? 0.45 : 0.85);
  }, [shown, status]);

  // Fit the map to a picked trek, or back to the whole region.
  useEffect(() => {
    if (status !== "ready") return;
    fitTo(selected ? trekLine(data, selected) : overviewCoords, true);
  }, [selected, status, data, fitTo, overviewCoords]);

  // On a phone the trek list is a row that scrolls sideways, so a trek picked by tapping its
  // line on the map would otherwise be highlighted somewhere off-screen.
  useEffect(() => {
    if (!selected) return;
    const list = listRef.current;
    const chip = list?.querySelector<HTMLElement>(`[data-trek="${CSS.escape(selected)}"]`);
    if (!list || !chip) return;
    if (list.scrollWidth <= list.clientWidth) return;
    chip.scrollIntoView({ behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest", inline: "nearest" });
  }, [selected]);

  // Stacked (phone) layout only: the card is added below the list, so it can open just off the
  // bottom of the screen. Nudge the page down by however much of it is hanging over, and no more,
  // so the map stays where it is.
  useEffect(() => {
    if (!selected) return;
    const card = cardRef.current;
    if (!card || getComputedStyle(card).position !== "static") return;
    const over = card.getBoundingClientRect().bottom - window.innerHeight + 12;
    if (over > 0) window.scrollBy({ top: over, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }, [selected]);

  return (
    <div className="rgm" ref={wrapRef}>
      <div className="rgm-map-wrap">
        <div className="rgm-map" ref={mapEl} />
        {status !== "ready" && (
          <div className="rgm-cover" style={poster ? { backgroundImage: `url('${poster}')` } : undefined}>
            <span>{status === "error" ? "The 3D map couldn't load on this device." : "Loading the map…"}</span>
          </div>
        )}

        {/* Trek list: also the map's legend. */}
        <div className="rgm-panel">
          <p className="rgm-panel-title" id="rgm-list-title">
            {treks.length} treks on the map
          </p>
          <ul className="rgm-list" aria-labelledby="rgm-list-title" ref={listRef}>
            {treks.map((t) => (
              <li key={t.id}>
                <button
                  type="button"
                  className={`rgm-item${selected === t.id ? " is-on" : ""}`}
                  data-trek={t.id}
                  aria-pressed={selected === t.id}
                  onClick={() => setSelected(selected === t.id ? null : t.id)}
                  onMouseEnter={() => setHovered(t.id)}
                  onMouseLeave={() => setHovered(null)}
                  onFocus={() => setHovered(t.id)}
                  onBlur={() => setHovered(null)}
                >
                  <span className="rgm-item-name">
                    {t.title}
                    {t.classic && <span className="rgm-item-classic">Classic</span>}
                  </span>
                  <span className="rgm-item-days">{t.days} days</span>
                </button>
              </li>
            ))}
          </ul>
        </div>

        {selectedTrek && (
          <div className="rgm-card" role="status" ref={cardRef}>
            {/* Two ways back to the whole region, one per layout. On a wide screen the card sits
                on top of the map, so an X in its corner reads as "put this back"; stacked under
                the map on a phone there is nothing to close, so the action is spelled out. CSS
                shows exactly one of them. */}
            <button type="button" className="rgm-card-close" onClick={() => setSelected(null)} aria-label="Show all treks">
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
            <DifficultyBadge level={selectedTrek.difficulty} size="sm" />
            <p className="rgm-card-title">{selectedTrek.title}</p>
            <p className="rgm-card-meta">{selectedTrek.days} days</p>
            <div className="rgm-card-actions">
              <Link href={selectedTrek.href}>View this trek</Link>
              <button type="button" className="rgm-card-showall" onClick={() => setSelected(null)}>Show all treks</button>
            </div>
          </div>
        )}
      </div>
      <p className="rgm-note">Routes are drawn village to village, so they&apos;re approximate. Each trek&apos;s page has the day-by-day itinerary.</p>
    </div>
  );
}
