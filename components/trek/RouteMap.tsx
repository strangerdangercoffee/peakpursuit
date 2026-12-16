"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import { useCallback, useEffect, useRef, useState } from "react";
import type { Map as MLMap, StyleSpecification } from "maplibre-gl";
import type { RouteStop, TrekRoute } from "@/data/treks/routes";

/*
 * 3D route map for trek pages (MapLibre GL).
 *
 * TILE SOURCES (both free for a commercial site):
 *   - Satellite imagery: Esri World Imagery through ArcGIS Location Platform. Set
 *     NEXT_PUBLIC_ARCGIS_API_KEY (free account; 2M basemap tiles a month on the free tier).
 *     Without a key it falls back to the public endpoint, which is for local development only.
 *   - Elevation: Terrain Tiles on AWS Open Data (Mapzen), free with attribution.
 *
 * NEVER-PAY SAFETY NET: the style always carries a "relief" look built only from the free
 * elevation data (colour by height + shading). It is used when
 *   - NEXT_PUBLIC_MAP_STYLE=relief, or
 *   - there's no ArcGIS key in production, or
 *   - satellite tiles start failing (e.g. the free monthly allowance is used up; keep
 *     pay-as-you-go switched off in ArcGIS so it can never bill).
 * In development, add ?map=relief to the page URL to preview it.
 */

type LngLat = [number, number];

interface Props {
  route: TrekRoute;
  /** Formats an altitude in the visitor's units. */
  formatAlt: (m: number) => string;
  activeDay: number | null;
  onSelectDay: (day: number) => void;
  /** Poster image shown until the map loads. */
  poster?: string;
  /** Pixels at the bottom of the map hidden behind something (the phone day panel). */
  bottomInset?: number;
}

const ARCGIS_KEY = process.env.NEXT_PUBLIC_ARCGIS_API_KEY;
const IMAGERY = ARCGIS_KEY
  ? `https://ibasemaps-api.arcgis.com/arcgis/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}?token=${ARCGIS_KEY}`
  : "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";
const DEM = "https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png";

// Looking east across the Khumbu, so the route runs left (north) to right (south)
// with Everest, Lhotse and Ama Dablam behind it.
const OVERVIEW = { pitch: 58, bearing: 100 };
const FLY = { pitch: 62, zoom: 13, ms: 30000 };

export type MapLook = "satellite" | "relief";

export function initialLook(): MapLook {
  if (process.env.NEXT_PUBLIC_MAP_STYLE === "relief") return "relief";
  if (process.env.NODE_ENV !== "production" && new URLSearchParams(window.location.search).get("map") === "relief") return "relief";
  if (process.env.NODE_ENV === "production" && !ARCGIS_KEY) return "relief";
  return "satellite";
}

/** Shows one look and hides the other. */
export function applyLook(map: MLMap, look: MapLook) {
  const sat = look === "satellite" ? "visible" : "none";
  const rel = look === "relief" ? "visible" : "none";
  map.setLayoutProperty("satellite", "visibility", sat);
  map.setLayoutProperty("relief", "visibility", rel);
  map.setLayoutProperty("relief-shade", "visibility", rel);
  map.setLayoutProperty("hillshade", "visibility", sat);
}

/** Satellite (or free relief) look with 3D terrain and sky. Extra sources and layers go on top. */
export function baseMapStyle(
  look: MapLook,
  extraSources: StyleSpecification["sources"],
  extraLayers: StyleSpecification["layers"]
): StyleSpecification {
  const sat = look === "satellite" ? "visible" : "none";
  const rel = look === "relief" ? "visible" : "none";
  const dem = {
    type: "raster-dem" as const,
    tiles: [DEM],
    tileSize: 256,
    maxzoom: 14,
    encoding: "terrarium" as const,
    attribution: "Elevation: Mapzen Terrain Tiles on AWS (SRTM and GMTED2010 courtesy of the U.S. Geological Survey)",
  };
  return {
    version: 8,
    sources: {
      satellite: {
        type: "raster",
        tiles: [IMAGERY],
        tileSize: 256,
        maxzoom: 17,
        attribution: "Powered by Esri | Esri, Maxar, Earthstar Geographics, and the GIS User Community",
      },
      dem,
      demHill: { ...dem, attribution: "" },
      ...extraSources,
    },
    layers: [
      { id: "relief-bg", type: "background", paint: { "background-color": "#C9D7C2" } },
      {
        id: "relief",
        type: "color-relief",
        source: "demHill",
        layout: { visibility: rel },
        paint: {
          "color-relief-color": [
            "interpolate",
            ["linear"],
            ["elevation"],
            500, "#86A874",
            1500, "#9DB585",
            2600, "#B9C49A",
            3500, "#CBBE9C",
            4300, "#B7ADA2",
            4900, "#DCE1E7",
            5500, "#F4F7FA",
            7000, "#FFFFFF",
          ],
        },
      },
      {
        id: "relief-shade",
        type: "hillshade",
        source: "demHill",
        layout: { visibility: rel },
        paint: { "hillshade-exaggeration": 0.55, "hillshade-shadow-color": "#3A4F63", "hillshade-highlight-color": "#FFFDF7" },
      },
      { id: "satellite", type: "raster", source: "satellite", layout: { visibility: sat }, paint: { "raster-saturation": -0.05, "raster-contrast": 0.08 } },
      {
        id: "hillshade",
        type: "hillshade",
        source: "demHill",
        layout: { visibility: sat },
        paint: { "hillshade-exaggeration": 0.25, "hillshade-shadow-color": "#10355A", "hillshade-highlight-color": "#FFF8EE" },
      },
      ...extraLayers,
    ],
    // Keep exaggeration at 1: MapLibre 5 mis-places HTML markers when terrain is exaggerated.
    terrain: { source: "dem", exaggeration: 1 },
    sky: {
      "sky-color": "#6CB4EE",
      "horizon-color": "#E5F3FD",
      "fog-color": "#E5F3FD",
      "sky-horizon-blend": 0.6,
      "horizon-fog-blend": 0.7,
      "fog-ground-blend": 0.85,
    },
  };
}

function buildStyle(route: TrekRoute, look: MapLook): StyleSpecification {
  return baseMapStyle(
    look,
    {
      route: {
        type: "geojson",
        data: { type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: route.path } },
      },
    },
    [
      {
        id: "route-casing",
        type: "line",
        source: "route",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": "#FFFFFF", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 6, 11, 7, 14, 9], "line-opacity": 0.9 },
      },
      {
        id: "route-line",
        type: "line",
        source: "route",
        layout: { "line-join": "round", "line-cap": "round" },
        paint: { "line-color": "#FFC85C", "line-width": ["interpolate", ["linear"], ["zoom"], 8, 3.5, 11, 4, 14, 5.5] },
      },
    ]
  );
}

// ── geometry helpers ──
const RAD = Math.PI / 180;
function distM(a: LngLat, b: LngLat): number {
  const dLat = (b[1] - a[1]) * RAD;
  const dLng = (b[0] - a[0]) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.sqrt(h));
}
function bearingDeg(a: LngLat, b: LngLat): number {
  const y = Math.sin((b[0] - a[0]) * RAD) * Math.cos(b[1] * RAD);
  const x = Math.cos(a[1] * RAD) * Math.sin(b[1] * RAD) - Math.sin(a[1] * RAD) * Math.cos(b[1] * RAD) * Math.cos((b[0] - a[0]) * RAD);
  return (Math.atan2(y, x) / RAD + 360) % 360;
}
function lerpAngle(from: number, to: number, k: number): number {
  const d = ((to - from + 540) % 360) - 180;
  return from + d * k;
}
function makeAlong(path: LngLat[]) {
  const cum = [0];
  for (let i = 1; i < path.length; i++) cum.push(cum[i - 1] + distM(path[i - 1], path[i]));
  const total = cum[cum.length - 1];
  const at = (d: number): LngLat => {
    const x = Math.max(0, Math.min(total, d));
    let i = 1;
    while (i < cum.length - 1 && cum[i] < x) i++;
    const seg = cum[i] - cum[i - 1] || 1;
    const f = (x - cum[i - 1]) / seg;
    const a = path[i - 1];
    const b = path[i];
    return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f];
  };
  return { total, at };
}

export function formatDays(days: number[]): string {
  const sorted = [...days].sort((a, b) => a - b);
  const parts: string[] = [];
  for (let i = 0; i < sorted.length; i++) {
    const start = sorted[i];
    while (i + 1 < sorted.length && sorted[i + 1] === sorted[i] + 1) i++;
    parts.push(start === sorted[i] ? `${start}` : `${start}–${sorted[i]}`);
  }
  return parts.join(", ");
}

const SVG = (d: string) =>
  `<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const PLANE = SVG("M21 4L3 11l6 2.5L11.5 20l2.5-5 5-3.5L21 4zM9 13.5l12-9.5");
const PEAK = SVG("M2 20l7-12 4 6 2-3 7 9H2zM9 8l1.6 2.6");

function dayText(s: RouteStop): string {
  return s.kind === "highlight" ? `Day ${formatDays(s.days)}` : `Night${s.days.length > 1 ? "s" : ""} ${formatDays(s.days)}`;
}

function pinElement(s: RouteStop): HTMLButtonElement {
  const el = document.createElement("button");
  el.type = "button";
  el.className = `rm-pin rm-${s.kind}${s.major ? " rm-major" : ""}`;

  const dot = document.createElement("span");
  dot.className = "rm-dot";
  if (s.kind === "start") dot.innerHTML = PLANE;
  else if (s.kind === "highlight") dot.innerHTML = PEAK;
  else dot.textContent = formatDays(s.days).split(",")[0];

  const label = document.createElement("span");
  label.className = "rm-label";
  const name = document.createElement("strong");
  name.textContent = s.name;
  const meta = document.createElement("em");
  label.append(name, meta);

  el.append(dot, label);
  return el;
}

/** Writes the altitude (in the current units) into a pin's label and accessible name. */
function labelPin(el: HTMLButtonElement, s: RouteStop, fmt: (m: number) => string) {
  const meta = el.querySelector("em");
  if (meta) meta.textContent = `${fmt(s.alt)} · ${dayText(s)}`;
  el.setAttribute("aria-label", `${s.name}, ${fmt(s.alt)}. ${dayText(s)}.`);
}

/**
 * MapLibre works out the camera's target height from the terrain at the zoom it's heading
 * to. Until those detailed terrain tiles load it gets 0, which steers the camera inside the
 * mountain and shows a blank map. Fall back to coarser terrain zooms, which are usually loaded.
 */
export function patchTerrainLookup(map: MLMap) {
  const terrain = (map as unknown as { terrain?: { getElevationForLngLatZoom: (l: unknown, z: number) => number; __ppPatched?: boolean } }).terrain;
  if (!terrain || terrain.__ppPatched) return;
  const orig = terrain.getElevationForLngLatZoom.bind(terrain);
  terrain.getElevationForLngLatZoom = (lnglat: unknown, zoom: number) => {
    let e = orig(lnglat, zoom);
    for (let z = Math.floor(zoom) - 1; !(e > 0) && z >= 6; z--) e = orig(lnglat, z);
    return e || 0;
  };
  terrain.__ppPatched = true;
}

/**
 * Ground height in metres. Tries the detailed terrain first, then a coarser zoom (usually
 * loaded already), then `fallback`. MapLibre reports 0 or null for terrain it hasn't loaded.
 */
function groundAt(map: MLMap, p: [number, number], fallback?: number): number | undefined {
  const h = map.queryTerrainElevation(p);
  if (h != null && h > 10) return h;
  try {
    const LL = map.getCenter().constructor as new (lng: number, lat: number) => ReturnType<MLMap["getCenter"]>;
    const coarse = (map as unknown as { terrain?: { getElevationForLngLatZoom(l: unknown, z: number): number } }).terrain?.getElevationForLngLatZoom(new LL(p[0], p[1]), 11);
    if (coarse != null && coarse > 10) return coarse;
  } catch {
    /* fall through */
  }
  return fallback;
}

export default function RouteMap({ route, formatAlt, activeDay, onSelectDay, poster, bottomInset = 0 }: Props) {
  const insetRef = useRef(bottomInset);
  insetRef.current = bottomInset;
  const wrapRef = useRef<HTMLDivElement>(null);
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const pins = useRef<Record<string, HTMLButtonElement>>({});
  const raf = useRef<number | null>(null);
  const reduceMotion = useRef(false);
  const selectRef = useRef(onSelectDay);
  selectRef.current = onSelectDay;
  const fmtRef = useRef(formatAlt);
  fmtRef.current = formatAlt;

  const [near, setNear] = useState(false);
  const [status, setStatus] = useState<"idle" | "loading" | "ready" | "error">("idle");
  const [flying, setFlying] = useState(false);
  const [flyLabel, setFlyLabel] = useState("");

  // Only load the map (and its tiles) when it's about to scroll into view.
  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNear(true);
          io.disconnect();
        }
      },
      { rootMargin: "400px 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const overview = useCallback(
    (animate: boolean) => {
      const map = mapRef.current;
      if (!map) return;
      const lngs = route.stops.map((s) => s.lng);
      const lats = route.stops.map((s) => s.lat);
      const cam = map.cameraForBounds(
        [
          [Math.min(...lngs), Math.min(...lats)],
          [Math.max(...lngs), Math.max(...lats)],
        ],
        { padding: { top: 90, bottom: 70, left: 50, right: 50 }, bearing: route.bearing ?? OVERVIEW.bearing }
      );
      if (!cam) return;
      const target = { center: cam.center, zoom: (cam.zoom ?? 11) + (map.getCanvas().clientWidth < 520 ? -0.25 : 0.15), pitch: OVERVIEW.pitch, bearing: route.bearing ?? OVERVIEW.bearing };
      if (animate && !reduceMotion.current) map.flyTo({ ...target, duration: 1800 });
      else map.jumpTo(target);
    },
    [route]
  );

  const stopFly = useCallback(() => {
    if (raf.current != null) cancelAnimationFrame(raf.current);
    raf.current = null;
    setFlying(false);
    setFlyLabel("");
  }, []);

  // Create the map.
  useEffect(() => {
    if (!near || mapRef.current || !mapEl.current) return;
    let cancelled = false;
    reduceMotion.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const look = initialLook();
    setStatus("loading");

    import("maplibre-gl")
      .then((mod) => {
        if (cancelled || !mapEl.current) return;
        const ml = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod;
        let map: MLMap;
        try {
          map = new ml.Map({
            container: mapEl.current,
            style: buildStyle(route, look),
            center: [route.stops[0].lng, route.stops[0].lat],
            zoom: 11,
            pitch: OVERVIEW.pitch,
            bearing: route.bearing ?? OVERVIEW.bearing,
            maxPitch: 80,
            cooperativeGestures: true,
            attributionControl: { compact: true },
          });
        } catch {
          setStatus("error");
          return;
        }
        mapRef.current = map;
        if (process.env.NODE_ENV !== "production") (window as unknown as { __routeMap?: MLMap }).__routeMap = map;
        map.addControl(new ml.NavigationControl({ visualizePitch: true }), "top-right");
        map.addControl(new ml.FullscreenControl(), "top-right");

        // Pins are positioned by hand with map.project(), which accounts for terrain at every
        // zoom. (MapLibre's own Marker drifts off the terrain when zoomed out in 3D.)
        const layer = document.createElement("div");
        layer.className = "rm-pins";
        map.getCanvasContainer().appendChild(layer);
        for (const s of route.stops) {
          const el = pinElement(s);
          labelPin(el, s, fmtRef.current);
          el.addEventListener("click", (e) => {
            e.stopPropagation();
            selectRef.current(s.days[0]);
          });
          el.addEventListener("mousedown", (e) => e.stopPropagation());
          pins.current[s.id] = el;
          layer.appendChild(el);
        }
        const placePins = () => {
          const { width, height } = map.getCanvas().getBoundingClientRect();
          for (const s of route.stops) {
            const el = pins.current[s.id];
            if (!el) continue;
            const p = map.project([s.lng, s.lat]);
            const off = p.x < -80 || p.y < -80 || p.x > width + 80 || p.y > height + 80;
            el.style.visibility = off ? "hidden" : "visible";
            el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px) translate(-50%, -100%)`;
          }
          hideOverlappingLabels();
        };
        // When labels collide (zoomed out, small screens), keep the selected stop's label and
        // the ends of the route, and hide the ones underneath. Later stops win ties, so
        // Everest Base Camp beats Dingboche.
        const hideOverlappingLabels = () => {
          const kept: DOMRect[] = [];
          const order = [...route.stops].reverse().sort((a, b) => {
            const rank = (x: RouteStop) => (pins.current[x.id]?.classList.contains("is-active") ? 0 : x === route.stops[0] ? 1 : 2);
            return rank(a) - rank(b);
          });
          for (const s of order) {
            const label = pins.current[s.id]?.querySelector<HTMLElement>(".rm-label");
            if (!label) continue;
            label.classList.remove("rm-label-hidden");
            const r = label.getBoundingClientRect();
            if (r.width === 0) continue; // label not shown at this zoom
            const hits = kept.some((k) => r.left < k.right && r.right > k.left && r.top < k.bottom && r.bottom > k.top);
            if (hits) label.classList.add("rm-label-hidden");
            else kept.push(r);
          }
        };
        map.on("render", placePins);

        // If satellite tiles keep failing (allowance used up, key revoked, outage),
        // switch to the free relief look instead of showing a blank map.
        let satErrors = 0;
        map.on("error", (e) => {
          const src = (e as unknown as { sourceId?: string }).sourceId;
          if (src === "satellite" && ++satErrors === 3) applyLook(map, "relief");
        });

        // Any manual interaction cancels the fly-through.
        const cancelFly = () => {
          if (raf.current != null) stopFly();
        };
        map.on("dragstart", cancelFly);
        map.on("wheel", cancelFly);
        map.on("touchstart", cancelFly);

        // Show every label once zoomed in; at the overview only the main ones.
        const syncZoom = () => wrapRef.current?.classList.toggle("rm-zoomed", map.getZoom() >= 12.6);
        map.on("zoom", syncZoom);

        map.on("terrain", () => patchTerrainLookup(map));
        map.once("load", () => {
          if (cancelled) return;
          patchTerrainLookup(map);
          overview(false);
          syncZoom();
          // Start with the credits collapsed to the (i) button so they don't cover the controls.
          mapEl.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
          setStatus("ready");
        });
      })
      .catch(() => setStatus("error"));

    return () => {
      cancelled = true;
    };
  }, [near, route, overview, stopFly]);

  // Tidy up on unmount.
  useEffect(
    () => () => {
      if (raf.current != null) cancelAnimationFrame(raf.current);
      mapRef.current?.remove();
      mapRef.current = null;
    },
    []
  );

  // Relabel pins when the units change.
  useEffect(() => {
    for (const s of route.stops) {
      const el = pins.current[s.id];
      if (el) labelPin(el, s, formatAlt);
    }
  }, [formatAlt, route, status]);

  // Follow the selected day.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || status !== "ready") return;
    for (const s of route.stops) pins.current[s.id]?.classList.toggle("is-active", activeDay != null && s.days.includes(activeDay));
    if (activeDay == null) return;
    const focus = route.stops.find((s) => s.id === route.dayFocus[activeDay]);
    if (!focus) return;
    stopFly();
    map.flyTo({
      center: [focus.lng, focus.lat],
      zoom: 13.2,
      pitch: 60,
      bearing: map.getBearing(),
      // Keep the stop above the "Fly the route" buttons along the bottom of the map.
      padding: { top: 0, right: 0, left: 0, bottom: insetRef.current || 70 },
      duration: reduceMotion.current ? 0 : 2000,
    });
  }, [activeDay, status, route, stopFly]);

  // When the covered area changes (the phone panel closes), re-centre in the visible part.
  useEffect(() => {
    const map = mapRef.current;
    if (!map || status !== "ready") return;
    const p = map.getPadding();
    // A day change flies with the new padding already; don't interrupt it.
    const bottom = bottomInset || 70;
    if (p.bottom === bottom || map.isMoving()) return;
    map.easeTo({ padding: { top: p.top, right: p.right, left: p.left, bottom }, duration: reduceMotion.current ? 0 : 500 });
  }, [bottomInset, status]);

  const startFly = () => {
    const map = mapRef.current;
    if (!map) return;
    const path = route.flyPath;
    const { total, at } = makeAlong(path);
    let bearing = bearingDeg(path[0], path[1]);
    const onPath = route.stops.filter((s) => path.some((p) => p[0] === s.lng && p[1] === s.lat));
    setFlying(true);
    // Camera moves must carry the ground height, or high, steep views can put the camera
    // inside the mountain and render nothing.
    const ground = (p: LngLat) => groundAt(map, p as [number, number]);
    let elev = groundAt(map, path[0] as [number, number], onPath[0]?.alt) ?? 0;
    map.flyTo({ center: path[0], zoom: FLY.zoom, pitch: FLY.pitch, bearing, elevation: elev, duration: 1600 });
    map.once("moveend", () => {
      let t0: number | null = null;
      let lastLabel = "";
      const frame = (now: number) => {
        if (t0 == null) t0 = now;
        const f = Math.min(1, (now - t0) / FLY.ms);
        const d = f * total;
        const pos = at(d);
        const ahead = at(d + total * 0.035);
        if (distM(pos, ahead) > 30) bearing = lerpAngle(bearing, bearingDeg(pos, ahead), 0.035);
        const g = ground(pos);
        if (g != null) elev += (g - elev) * 0.08;
        map.jumpTo({ center: pos, bearing, pitch: FLY.pitch, zoom: FLY.zoom, elevation: elev });

        // Name the place we're passing.
        const hit = onPath.find((s) => distM(pos, [s.lng, s.lat]) < 900);
        const label = hit ? `${hit.name}, ${fmtRef.current(hit.alt)}` : lastLabel;
        if (label !== lastLabel) {
          lastLabel = label;
          setFlyLabel(label);
        }

        if (f < 1) raf.current = requestAnimationFrame(frame);
        else {
          raf.current = null;
          setFlying(false);
          setTimeout(() => setFlyLabel(""), 2500);
        }
      };
      raf.current = requestAnimationFrame(frame);
    });
  };

  return (
    <div className="rm-wrap" ref={wrapRef}>
      <div className="rm-map" ref={mapEl} />

      {status !== "ready" && (
        <div className="rm-cover" style={poster ? { backgroundImage: `url('${poster}')` } : undefined}>
          <span>{status === "error" ? "The 3D map couldn't load on this device." : "Loading the 3D map…"}</span>
        </div>
      )}

      {status === "ready" && (
        <>
          <div className="rm-legend" aria-hidden="true">
            <span><i className="rm-key rm-key-night" /> Overnight stop</span>
            <span><i className="rm-key rm-key-peak" /> Viewpoint</span>
            <span><i className="rm-key rm-key-start" /> Start / finish</span>
          </div>
          {flyLabel && <div className="rm-flylabel" aria-live="polite">{flyLabel}</div>}
          <div className="rm-actions">
            {!reduceMotion.current &&
              (flying ? (
                <button type="button" className="rm-btn" onClick={stopFly}>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><rect x="6" y="5" width="4" height="14" rx="1" /><rect x="14" y="5" width="4" height="14" rx="1" /></svg>
                  Stop
                </button>
              ) : (
                <button type="button" className="rm-btn rm-btn-primary" onClick={startFly}>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor" aria-hidden="true"><polygon points="6,4 20,12 6,20" /></svg>
                  Fly the route
                </button>
              ))}
            <button
              type="button"
              className="rm-btn"
              onClick={() => {
                stopFly();
                overview(true);
              }}
            >
              Whole route
            </button>
          </div>
          {route.approximate && <div className="rm-approx">Route line approximate</div>}
        </>
      )}
    </div>
  );
}
