"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import "./regions-overview-map.css";
import { useEffect, useRef, useState } from "react";
import type { Map as MLMap } from "maplibre-gl";
import { baseMapStyle } from "@/components/trek/RouteMap";
import { REGION_LIST } from "@/data/treks";

/*
 * Flat map of where the regions are, for the /treks page. Uses the free relief look (no
 * satellite tiles), shown straight down. Each region is a button: it ticks that region in
 * the Region filter, so the map and the filters always agree.
 */

/** A point that stands for each region on the map (a main valley or town, not a border). */
const POINTS: Record<string, [number, number]> = {
  everest: [86.78, 27.88],
  makalu: [87.09, 27.85],
  kangchenjunga: [88.0, 27.62],
  langtang: [85.55, 28.2],
  manaslu: [84.6, 28.52],
  annapurna: [83.88, 28.48],
  tibet: [88.4, 29.2],
  bhutan: [89.9, 27.45],
};
const PLACES: { name: string; at: [number, number]; kind: "country" | "city" }[] = [
  { name: "Nepal", at: [83.2, 27.95], kind: "country" },
  { name: "Tibet (China)", at: [85.2, 29.45], kind: "country" },
  { name: "Bhutan", at: [90.45, 27.12], kind: "country" },
  { name: "India", at: [84.6, 27.1], kind: "country" },
  { name: "Kathmandu", at: [85.324, 27.7172], kind: "city" },
];
const BOUNDS: [[number, number], [number, number]] = [
  [82.6, 26.9],
  [91.0, 29.8],
];
/** Labels that sit to the left of their dot, so neighbours don't collide. */
const LABEL_LEFT = new Set(["everest", "annapurna"]);

/** The free relief look, flat: no 3D terrain or sky, and the satellite layers left out. */
function flatStyle() {
  const style = baseMapStyle("relief", {}, []);
  delete style.terrain;
  delete style.sky;
  style.layers = style.layers.filter((l) => l.id !== "satellite" && l.id !== "hillshade");
  delete style.sources.satellite;
  return style;
}

export default function RegionsOverviewMap({
  counts,
  selected,
  onToggle,
}: {
  counts: Record<string, number>;
  selected: string[];
  onToggle: (regionId: string) => void;
}) {
  const mapEl = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MLMap | null>(null);
  const pins = useRef<Record<string, HTMLElement>>({});
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const placeRef = useRef<() => void>(() => {});

  useEffect(() => {
    if (mapRef.current || !mapEl.current) return;
    let cancelled = false;
    import("maplibre-gl")
      .then((mod) => {
        if (cancelled || !mapEl.current) return;
        const ml = ((mod as unknown as { default?: typeof mod }).default ?? mod) as typeof mod;
        let map: MLMap;
        try {
          map = new ml.Map({
            container: mapEl.current,
            style: flatStyle(),
            bounds: BOUNDS,
            fitBoundsOptions: { padding: 10 },
            pitch: 0,
            maxPitch: 0,
            dragRotate: false,
            cooperativeGestures: true,
            attributionControl: { compact: true },
          });
        } catch {
          setStatus("error");
          return;
        }
        mapRef.current = map;
        map.touchZoomRotate.disableRotation();
        map.addControl(new ml.NavigationControl({ showCompass: false }), "top-right");
        const place = () => {
          for (const [key, el] of Object.entries(pins.current)) {
            const at = key.startsWith("place:") ? PLACES.find((p) => `place:${p.name}` === key)!.at : POINTS[key];
            if (!at) continue;
            const p = map.project(at);
            el.style.transform = `translate(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px)`;
          }
        };
        placeRef.current = place;
        map.on("render", place);
        map.once("load", () => {
          if (cancelled) return;
          mapEl.current?.querySelector(".maplibregl-ctrl-attrib")?.classList.remove("maplibregl-compact-show");
          setStatus("ready");
        });
      })
      .catch(() => setStatus("error"));
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(
    () => () => {
      mapRef.current?.remove();
      mapRef.current = null;
    },
    []
  );

  // Once the pins exist, put them in place (the map then moves them on every frame).
  useEffect(() => {
    if (status === "ready") placeRef.current();
  }, [status]);

  return (
    <div className="rom">
      <div className="rom-frame">
        <div className="rom-map" ref={mapEl} />
      {status !== "ready" && <div className="rom-cover">{status === "error" ? "The map couldn't load on this device." : "Loading the map…"}</div>}
      {status === "ready" && (
        <div className="rom-layer" aria-label="Regions on the map">
          {PLACES.map((p) => (
            <span
              key={p.name}
              ref={(el) => {
                if (el) pins.current[`place:${p.name}`] = el;
              }}
              className={`rom-place rom-${p.kind}`}
              aria-hidden="true"
            >
              <span>{p.name}</span>
            </span>
          ))}
          {REGION_LIST.filter((r) => POINTS[r.id]).map((r) => {
            const on = selected.includes(r.id);
            const n = counts[r.id] ?? 0;
            return (
              <button
                key={r.id}
                type="button"
                ref={(el) => {
                  if (el) pins.current[r.id] = el;
                }}
                className={`rom-pin${LABEL_LEFT.has(r.id) ? " rom-pin-left" : ""}${on ? " is-on" : ""}${n === 0 && !on ? " is-empty" : ""}`}
                aria-pressed={on}
                aria-label={`${r.name}, ${n} ${n === 1 ? "trek" : "treks"}`}
                onClick={() => onToggle(r.id)}
              >
                <span className="rom-dot" aria-hidden="true">{n}</span>
                <span className="rom-name">{r.name}</span>
              </button>
            );
          })}
        </div>
      )}
      </div>
      {/* On phones the pins shrink to numbered dots, and the names move here. */}
      <ul className="rom-list" aria-label="Regions">
        {REGION_LIST.filter((r) => POINTS[r.id]).map((r) => {
          const on = selected.includes(r.id);
          const n = counts[r.id] ?? 0;
          return (
            <li key={r.id}>
              <button type="button" className={`rom-chip${on ? " is-on" : ""}`} aria-pressed={on} disabled={!on && n === 0} onClick={() => onToggle(r.id)}>
                {r.name} <span>{n}</span>
              </button>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
