// Route maps for trek pages: overnight stops and the line drawn on the 3D map.
//
// Coordinates checked Dec 2026 against Wikipedia / Wikivoyage / GeoNames (Phakding is
// approximate). The route LINE joins villages in straight segments, so it is approximate:
// replace `path` with a real GPS track (GPX from Raj's phone, or OpenStreetMap) before launch.

import { KHUMBU } from "./regionRoutes";

export type StopKind = "start" | "overnight" | "highlight";

export interface RouteStop {
  id: string;
  name: string;
  lat: number;
  lng: number;
  /** Metres. */
  alt: number;
  kind: StopKind;
  /** Itinerary days that end here (overnight) or visit here (highlight). */
  days: number[];
  note?: string;
  /** Label shown even on the zoomed-out view. */
  major?: boolean;
}

export interface TrekRoute {
  trekId: string;
  /** True while `path` is straight lines between villages rather than a GPS track. */
  approximate: boolean;
  stops: RouteStop[];
  /** [lng, lat] points in walking order, out and back. */
  path: [number, number][];
  /** The part of the path used for the "Fly the route" animation. */
  flyPath: [number, number][];
  /** Which stop each itinerary day focuses on. */
  dayFocus: Record<number, string>;
  /** Compass direction the whole-route view looks toward (degrees). Defaults to the EBC view (100, looking east up the valley). */
  bearing?: number;
}

const P = {
  lukla: [86.7306, 27.6889],
  phakding: [86.7128, 27.7406],
  namche: [86.717, 27.8044],
  tengboche: [86.7639, 27.8361],
  pangboche: [86.7897, 27.8564],
  dingboche: [86.8314, 27.8923],
  thukla: [86.805, 27.9242],
  lobuche: [86.8103, 27.9481],
  gorakshep: [86.8286, 27.9806],
  ebc: [86.8528, 28.0025],
  kalapatthar: [86.8284, 27.9958],
  pheriche: [86.8199, 27.8936],
} satisfies Record<string, [number, number]>;

const ebcOut: [number, number][] = [
  P.lukla, P.phakding, P.namche, P.tengboche, P.pangboche, P.dingboche, P.thukla, P.lobuche, P.gorakshep, P.ebc,
];

/** Build a route from the Khumbu places used on the Everest region map. */
type StopSpec = { key: string; kind: StopKind; alt: number; days: number[]; note?: string; major?: boolean; name?: string };
function khumbuRoute(trekId: string, stops: StopSpec[], path: string[], fly: string[], dayFocus: Record<number, string>, bearing?: number): TrekRoute {
  const at = (k: string): [number, number] => {
    const p = KHUMBU[k];
    if (!p) throw new Error(`Unknown Khumbu place: ${k}`);
    return [p.lng, p.lat];
  };
  return {
    trekId,
    approximate: true,
    stops: stops.map((s) => ({
      id: s.key,
      name: s.name ?? KHUMBU[s.key].name,
      lat: KHUMBU[s.key].lat,
      lng: KHUMBU[s.key].lng,
      alt: s.alt,
      kind: s.kind,
      days: s.days,
      note: s.note,
      major: s.major,
    })),
    path: path.map(at),
    flyPath: fly.map(at),
    dayFocus,
    bearing,
  };
}

const GOKYO_OUT = ["lukla", "phakding", "namche", "khumjung", "phortse", "dole", "machhermo", "gokyo", "gokyoRi"];
const PASSES_LOOP = [
  "lukla", "phakding", "namche", "thame", "lungden", "renjoLa", "gokyo", "gokyoRi", "gokyo", "thagnak", "choLa", "dzongla",
  "lobuche", "gorakshep", "ebc", "gorakshep", "kalapatthar", "gorakshep", "lobuche", "kongmaLa", "chhukung",
];

export const ROUTES: Record<string, TrekRoute> = {
  ebc: {
    trekId: "ebc",
    approximate: true,
    stops: [
      { id: "lukla", major: true, name: "Lukla", lat: 27.6889, lng: 86.7306, alt: 2860, kind: "start", days: [13], note: "Flights to and from Kathmandu" },
      { id: "phakding", name: "Phakding", lat: 27.7406, lng: 86.7128, alt: 2652, kind: "overnight", days: [1] },
      { id: "namche", major: true, name: "Namche Bazaar", lat: 27.8044, lng: 86.717, alt: 3440, kind: "overnight", days: [2, 3, 4, 12] },
      { id: "tengboche", name: "Tengboche", lat: 27.8361, lng: 86.7639, alt: 3867, kind: "overnight", days: [5] },
      { id: "dingboche", major: true, name: "Dingboche", lat: 27.8923, lng: 86.8314, alt: 4410, kind: "overnight", days: [6, 7, 8] },
      { id: "lobuche", name: "Lobuche", lat: 27.9481, lng: 86.8103, alt: 4940, kind: "overnight", days: [9] },
      { id: "gorakshep", name: "Gorak Shep", lat: 27.9806, lng: 86.8286, alt: 5140, kind: "overnight", days: [10] },
      { id: "ebc", major: true, name: "Everest Base Camp", lat: 28.0025, lng: 86.8528, alt: 5364, kind: "highlight", days: [10], note: "Day visit from Gorak Shep" },
      { id: "kalapatthar", name: "Kalapathar", lat: 27.9958, lng: 86.8284, alt: 5545, kind: "highlight", days: [11], note: "Sunrise viewpoint" },
      { id: "pheriche", name: "Pheriche", lat: 27.8936, lng: 86.8199, alt: 4288, kind: "overnight", days: [11] },
    ],
    path: [
      ...ebcOut,
      P.gorakshep, P.kalapatthar, P.gorakshep, P.lobuche, P.thukla, P.pheriche, P.pangboche, P.tengboche, P.namche, P.phakding, P.lukla,
    ],
    flyPath: [...ebcOut, P.gorakshep, P.kalapatthar],
    dayFocus: {
      1: "phakding", 2: "namche", 3: "namche", 4: "namche", 5: "tengboche", 6: "dingboche", 7: "dingboche",
      8: "dingboche", 9: "lobuche", 10: "ebc", 11: "kalapatthar", 12: "namche", 13: "lukla", 14: "lukla",
    },
  },
  gokyo: khumbuRoute(
    "gokyo",
    [
      { key: "lukla", kind: "start", alt: 2860, days: [12], note: "Flights to and from Kathmandu", major: true },
      { key: "phakding", kind: "overnight", alt: 2652, days: [1] },
      { key: "namche", kind: "overnight", alt: 3440, days: [2, 3, 11], major: true },
      { key: "phortse", kind: "overnight", alt: 3810, days: [4] },
      { key: "dole", kind: "overnight", alt: 4040, days: [5, 10] },
      { key: "machhermo", kind: "overnight", alt: 4470, days: [6] },
      { key: "gokyo", kind: "overnight", alt: 4790, days: [7, 8, 9], major: true },
      { key: "gokyoRi", kind: "highlight", alt: 5357, days: [8], note: "Viewpoint above the lakes", major: true },
    ],
    [...GOKYO_OUT, "gokyo", "machhermo", "dole", "namche", "phakding", "lukla"],
    GOKYO_OUT,
    { 1: "phakding", 2: "namche", 3: "namche", 4: "phortse", 5: "dole", 6: "machhermo", 7: "gokyo", 8: "gokyoRi", 9: "gokyo", 10: "dole", 11: "namche", 12: "lukla", 13: "lukla" },
    0 // looking north up the Gokyo valley
  ),
  "3passes": khumbuRoute(
    "3passes",
    [
      { key: "lukla", kind: "start", alt: 2860, days: [18, 19], note: "Flights to and from Kathmandu", major: true },
      { key: "phakding", kind: "overnight", alt: 2652, days: [1] },
      { key: "namche", kind: "overnight", alt: 3440, days: [2, 3, 17], major: true },
      { key: "thame", kind: "overnight", alt: 3800, days: [4] },
      { key: "lungden", kind: "overnight", alt: 4380, days: [5, 6] },
      { key: "renjoLa", kind: "highlight", alt: 5360, days: [7], note: "First pass", major: true },
      { key: "gokyo", kind: "overnight", alt: 4790, days: [7, 8], major: true },
      { key: "gokyoRi", kind: "highlight", alt: 5357, days: [8], note: "Viewpoint above the lakes" },
      { key: "thagnak", name: "Thangnak", kind: "overnight", alt: 4700, days: [9] },
      { key: "choLa", kind: "highlight", alt: 5420, days: [10], note: "Second pass, with a glacier crossing", major: true },
      { key: "dzongla", kind: "overnight", alt: 4830, days: [10] },
      { key: "lobuche", kind: "overnight", alt: 4940, days: [11, 13] },
      { key: "gorakshep", kind: "overnight", alt: 5140, days: [12] },
      { key: "ebc", kind: "highlight", alt: 5364, days: [12], note: "Day visit from Gorak Shep", major: true },
      { key: "kalapatthar", kind: "highlight", alt: 5545, days: [13], note: "Sunrise viewpoint" },
      { key: "kongmaLa", kind: "highlight", alt: 5535, days: [14], note: "Third and highest pass", major: true },
      { key: "chhukung", kind: "overnight", alt: 4730, days: [14, 15] },
      { key: "pangboche", kind: "overnight", alt: 3930, days: [16] },
    ],
    [...PASSES_LOOP, "dingboche", "pangboche", "tengboche", "namche", "phakding", "lukla"],
    PASSES_LOOP,
    {
      1: "phakding", 2: "namche", 3: "namche", 4: "thame", 5: "lungden", 6: "lungden", 7: "renjoLa", 8: "gokyoRi", 9: "thagnak", 10: "choLa",
      11: "lobuche", 12: "ebc", 13: "kalapatthar", 14: "kongmaLa", 15: "chhukung", 16: "pangboche", 17: "namche", 18: "lukla", 19: "lukla", 20: "lukla",
    }
  ),
};

export const getRoute = (trekId: string): TrekRoute | null => ROUTES[trekId] ?? null;
