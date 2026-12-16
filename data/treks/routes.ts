// Route maps for trek pages: overnight stops and the line drawn on the 3D map.
//
// Coordinates checked Dec 2026 against Wikipedia / Wikivoyage / GeoNames (Phakding is
// approximate). The route LINE joins villages in straight segments, so it is approximate:
// replace `path` with a real GPS track (GPX from Raj's phone, or OpenStreetMap) before launch.

import { KHUMBU, REGION_MAPS, type MapPlace } from "./regionRoutes";
import { ALL_TREKS } from "./index";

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

/** Build a route from a region map's places (the Khumbu unless another set is passed). */
type StopSpec = { key: string; kind: StopKind; alt: number; days: number[]; note?: string; major?: boolean; name?: string };
function khumbuRoute(
  trekId: string,
  stops: StopSpec[],
  path: string[],
  fly: string[],
  dayFocus: Record<number, string>,
  bearing?: number,
  places: Record<string, MapPlace> = KHUMBU
): TrekRoute {
  const at = (k: string): [number, number] => {
    const p = places[k];
    if (!p) throw new Error(`Unknown place: ${k}`);
    return [p.lng, p.lat];
  };
  return {
    trekId,
    approximate: true,
    stops: stops.map((s) => ({
      id: s.key,
      name: s.name ?? places[s.key].name,
      lat: places[s.key].lat,
      lng: places[s.key].lng,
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

/**
 * Build a route from a trek's itinerary: each night's stop comes from the day's "stay", the line
 * from the trek's path on the region map, and viewpoints/passes are listed by hand.
 */
type Highlight = { key: string; day: number; alt: number; note?: string; major?: boolean };
const STAY_ALIASES: Record<string, string> = { thangnak: "thagnak" };
function itineraryRoute(
  trekId: string,
  highlights: Highlight[],
  opts: { major?: string[]; fly?: string[]; bearing?: number; aliases?: Record<string, string> } = {}
): TrekRoute {
  const trek = ALL_TREKS.find((t) => t.id === trekId);
  const regionMap = trek ? REGION_MAPS[trek.region] : undefined;
  const path = regionMap?.paths[trekId];
  if (!trek || !regionMap || !path) throw new Error(`No trek or region path for ${trekId}`);
  const places = regionMap.places;
  const byName = (name: string) => {
    const n = name.toLowerCase();
    const alias = opts.aliases?.[n] ?? STAY_ALIASES[n];
    if (alias) return alias;
    // Only places on this trek's line count (a night in Pokhara isn't a stop on the trail).
    return path.find((k) => places[k]?.name.toLowerCase() === n) ?? null;
  };
  const nights = new Map<string, { alt: number; days: number[] }>();
  const dayFocus: Record<number, string> = {};
  for (const d of trek.itinerary) {
    const place = d.stay.split(",").slice(1).join(",").trim();
    const key = byName(place);
    if (key) {
      const n = nights.get(key) ?? { alt: d.sleepAlt ?? 0, days: [] };
      n.days.push(d.day);
      nights.set(key, n);
      dayFocus[d.day] = key;
    }
  }
  const firstNight = Math.min(...Object.keys(dayFocus).map(Number));
  for (const d of trek.itinerary) if (!dayFocus[d.day]) dayFocus[d.day] = d.day < firstNight ? path[0] : path[path.length - 1];
  const ends = new Set([path[0], path[path.length - 1]]);
  for (const h of highlights) dayFocus[h.day] = h.key;
  // The flight home ends the trip: focus the last day on where it starts.
  const last = trek.itinerary[trek.itinerary.length - 1];
  if (!dayFocus[last.day]) dayFocus[last.day] = path[path.length - 1];
  const major = new Set(opts.major ?? []);
  const stops: StopSpec[] = [];
  for (const k of path) {
    if (stops.some((s) => s.key === k)) continue;
    const n = nights.get(k);
    // A start or finish without a night there links to the days whose title names it ("Drive to Nayapul…").
    const passDays = trek.itinerary.filter((d) => d.title.toLowerCase().includes(places[k].name.toLowerCase())).map((d) => d.day);
    if (ends.has(k)) stops.push({ key: k, kind: "start", alt: n?.alt ?? places[k].alt ?? 0, days: n?.days ?? passDays, note: k === "lukla" ? "Flights to and from Kathmandu" : undefined, major: true });
    else if (n) stops.push({ key: k, kind: "overnight", alt: n.alt, days: n.days, major: major.has(k) });
  }
  for (const h of highlights) {
    const at = stops.findIndex((s) => s.days.includes(h.day));
    const spec: StopSpec = { key: h.key, kind: "highlight", alt: h.alt, days: [h.day], note: h.note, major: h.major };
    stops.splice(at >= 0 ? at + 1 : stops.length, 0, spec);
  }
  // Fly the route up to the highest point.
  const top = highlights.reduce<Highlight | null>((m, h) => (!m || h.alt > m.alt ? h : m), null);
  const fly = opts.fly ?? (top ? path.slice(0, path.indexOf(top.key) + 1) : path);
  return khumbuRoute(trekId, stops, path, fly, dayFocus, opts.bearing, places);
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
      { key: "thagnak", kind: "overnight", alt: 4700, days: [9] },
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
  namche: itineraryRoute("namche", [{ key: "khumjung", day: 3, alt: 3790, note: "Day walk above Namche" }], { major: ["namche"] }),
  amadablam: itineraryRoute("amadablam", [{ key: "amaDablamBC", day: 6, alt: 4600, note: "Day walk from Pangboche", major: true }], { major: ["namche", "tengboche"] }),
  renjola: itineraryRoute(
    "renjola",
    [
      { key: "renjoLa", day: 8, alt: 5360, note: "The pass", major: true },
      { key: "gokyoRi", day: 9, alt: 5357, note: "Viewpoint above the lakes" },
    ],
    { major: ["namche", "thame", "gokyo"], bearing: 0 }
  ),
  chola: itineraryRoute(
    "chola",
    [
      { key: "ebc", day: 8, alt: 5364, note: "Day visit from Gorak Shep", major: true },
      { key: "choLa", day: 10, alt: 5420, note: "The pass, with a glacier crossing", major: true },
      { key: "gokyoRi", day: 12, alt: 5357, note: "Viewpoint above the lakes" },
    ],
    { major: ["namche", "dingboche", "gokyo"] }
  ),
  chhukung: itineraryRoute(
    "chhukung",
    [
      { key: "chhukungRi", day: 8, alt: 5550, note: "Summit viewpoint", major: true },
      { key: "imjaTsho", day: 9, alt: 5010, note: "Glacial lake" },
    ],
    { major: ["namche", "dingboche", "chhukung"] }
  ),
  jiri: itineraryRoute(
    "jiri",
    [
      { key: "lamjuraLa", day: 5, alt: 3530, note: "Highest point of the lower trail" },
      { key: "ebc", day: 17, alt: 5364, note: "Day visit from Gorak Shep", major: true },
    ],
    { major: ["junbesi", "namche", "dingboche"] }
  ),
  kalapathar: itineraryRoute(
    "kalapathar",
    [
      { key: "ebc", day: 9, alt: 5364, note: "Day visit from Gorak Shep", major: true },
      { key: "kalapatthar", day: 10, alt: 5545, note: "Sunrise viewpoint", major: true },
    ],
    { major: ["namche", "dingboche"] }
  ),
  lobuche: itineraryRoute(
    "lobuche",
    [
      { key: "ebc", day: 8, alt: 5364, note: "Day visit from Gorak Shep", major: true },
      { key: "kalapatthar", day: 9, alt: 5545, note: "Sunrise viewpoint" },
      { key: "lobucheEast", day: 12, alt: 6119, note: "Summit", major: true },
    ],
    { major: ["namche", "dingboche"] }
  ),
  island: itineraryRoute(
    "island",
    [
      { key: "chhukungRi", day: 8, alt: 5550, note: "Acclimatization climb" },
      { key: "imjaTsho", day: 9, alt: 5010, note: "Glacial lake" },
      { key: "islandPeak", day: 13, alt: 6189, note: "Summit", major: true },
    ],
    { major: ["namche", "dingboche", "chhukung"] }
  ),
  mera: itineraryRoute(
    "mera",
    [
      { key: "meraPeak", day: 13, alt: 6476, note: "Summit", major: true },
      { key: "zatrwaLa", day: 17, alt: 4600, note: "Pass back to Lukla" },
    ],
    { major: ["kothe", "khare"], aliases: { thangnak: "hinkuThangnak" } }
  ),
  "annapurna-poon-hill": itineraryRoute(
    "annapurna-poon-hill",
    [{ key: "poonHill", day: 4, alt: 3210, note: "Sunrise viewpoint", major: true }],
    { major: ["ghorepani", "ghandruk"], bearing: 0 }
  ),
  "annapurna-mardi-himal": itineraryRoute(
    "annapurna-mardi-himal",
    [{ key: "mardiView", day: 7, alt: 4200, note: "Viewpoint below Mardi Himal", major: true }],
    { major: ["highCamp"], bearing: 0 }
  ),
  "annapurna-khopra-ridge": itineraryRoute(
    "annapurna-khopra-ridge",
    [
      { key: "muldai", day: 5, alt: 3637, note: "Sunrise viewpoint" },
      { key: "khayerLake", day: 6, alt: 4600, note: "Sacred lake, day walk", major: true },
      { key: "poonHill", day: 9, alt: 3210, note: "Sunrise viewpoint" },
    ],
    { major: ["ghandruk", "khopra", "ghorepani"], bearing: 0 }
  ),
  "annapurna-base-camp": itineraryRoute("annapurna-base-camp", [], {
    major: ["ghandruk", "chomrong", "mbc", "abc"],
    aliases: { mbc: "mbc", abc: "abc" },
    fly: ["nayapul", "ghandruk", "chomrong", "bamboo", "himalaya", "deurali", "mbc", "abc"],
    bearing: 0,
  }),
  "annapurna-circuit": itineraryRoute(
    "annapurna-circuit",
    [{ key: "thorongLa", day: 11, alt: 5416, note: "The pass", major: true }],
    { major: ["chame", "manang", "muktinath"], bearing: 210 }
  ),
  "annapurna-tilicho-lake": itineraryRoute(
    "annapurna-tilicho-lake",
    [
      { key: "tilichoLake", day: 9, alt: 4919, note: "Day walk from base camp", major: true },
      { key: "thorongLa", day: 13, alt: 5416, note: "The pass", major: true },
    ],
    { major: ["chame", "manang", "muktinath"], bearing: 210 }
  ),
  "langtang-valley": itineraryRoute(
    "langtang-valley",
    [
      { key: "kyanjinRi", day: 6, alt: 4773, note: "Acclimatization climb" },
      { key: "tserkoRi", day: 7, alt: 4984, note: "Dawn climb", major: true },
    ],
    { major: ["lamaHotel", "langtangVillage", "kyanjin"], bearing: 20 }
  ),
  "langtang-gosaikunda-helambu": itineraryRoute(
    "langtang-gosaikunda-helambu",
    [
      { key: "kyanjinRi", day: 6, alt: 4773, note: "Acclimatization climb" },
      { key: "laurebinaLa", day: 16, alt: 4610, note: "The pass", major: true },
    ],
    { major: ["kyanjin", "dhunche", "gosaikunda", "kutumsang"], bearing: 0 }
  ),
  "langtang-gosaikunda": itineraryRoute("langtang-gosaikunda", [], {
    major: ["singGompa", "gosaikunda"],
    fly: ["dhunche", "deurali", "singGompa", "cholangpati", "laurebinaYak", "gosaikunda"],
    bearing: 60,
  }),
  "langtang-tamang-heritage": itineraryRoute(
    "langtang-tamang-heritage",
    [{ key: "nagthali", day: 5, alt: 3300, note: "Ridge viewpoint", major: true }],
    { major: ["gatlang", "tatopani", "briddim"], bearing: 0 }
  ),
  "langtang-ganja-la": itineraryRoute(
    "langtang-ganja-la",
    [
      { key: "kyanjinRi", day: 6, alt: 4773, note: "Acclimatization climb" },
      { key: "tserkoRi", day: 7, alt: 4984, note: "Dawn climb" },
      { key: "ganjaLa", day: 10, alt: 5130, note: "The pass", major: true },
    ],
    { major: ["kyanjin", "ngegang", "tarkeghyang"], bearing: 0 }
  ),
  "manaslu-circuit": itineraryRoute(
    "manaslu-circuit",
    [{ key: "larkyaLa", day: 11, alt: 5106, note: "The pass", major: true }],
    { major: ["jagat", "samagaun", "samdo", "bimthang"], bearing: 225 }
  ),
  "manaslu-tsum-valley": itineraryRoute(
    "manaslu-tsum-valley",
    [{ key: "rachenGompa", day: 9, alt: 3240, note: "Nunnery" }],
    { major: ["jagat", "chhokangparo", "muGompa"], bearing: 340 }
  ),
  "manaslu-base-camp": itineraryRoute(
    "manaslu-base-camp",
    [
      { key: "pungyen", day: 7, alt: 4000, note: "Monastery day hike" },
      { key: "manasluBC", day: 8, alt: 4800, note: "Day hike", major: true },
    ],
    { major: ["jagat", "namrung", "samagaun"], bearing: 340 }
  ),
  "manaslu-circuit-tsum-valley": itineraryRoute(
    "manaslu-circuit-tsum-valley",
    [{ key: "larkyaLa", day: 20, alt: 5106, note: "The pass", major: true }],
    { major: ["jagat", "muGompa", "samagaun", "samdo", "bimthang"], bearing: 225 }
  ),
  "makalu-base-camp": itineraryRoute(
    "makalu-base-camp",
    [{ key: "shiptonLa", day: 7, alt: 4216, note: "Ridge passes" }],
    { major: ["tashigaon", "khongmaDanda", "yangriKharka", "makaluBC"], bearing: 320 }
  ),
  "makalu-base-camp-express": itineraryRoute(
    "makalu-base-camp-express",
    [{ key: "shiptonLa", day: 5, alt: 4216, note: "Ridge passes" }],
    { major: ["tashigaon", "khongmaDanda", "yangriKharka", "makaluBC"], bearing: 320 }
  ),
  "makalu-sherpani-col-amphu-labtsa": itineraryRoute(
    "makalu-sherpani-col-amphu-labtsa",
    [
      { key: "shiptonLa", day: 7, alt: 4216, note: "Ridge passes" },
      { key: "sherpaniCol", day: 18, alt: 6180, note: "First col", major: true },
      { key: "westCol", day: 19, alt: 6190, note: "Highest point", major: true },
      { key: "amphuLabtsa", day: 23, alt: 5845, note: "Last pass", major: true },
    ],
    {
      major: ["khongmaDanda", "makaluBC", "baruntseBC", "chhukung"],
      aliases: { "plateau between sherpani col and west col": "plateauCamp", "baruntse base camp (hongu basin)": "baruntseBC" },
      bearing: 0,
    }
  ),
  "kangchenjunga-north-base-camp": itineraryRoute(
    "kangchenjunga-north-base-camp",
    [{ key: "pangpema", day: 11, alt: 5143, note: "North base camp, day hike", major: true }],
    { major: ["ghunsa", "kambachen", "lhonak"], bearing: 20 }
  ),
  "kangchenjunga-south-base-camp": itineraryRoute(
    "kangchenjunga-south-base-camp",
    [{ key: "oktang", day: 10, alt: 4730, note: "South base camp viewpoint, day hike", major: true }],
    { major: ["yamphudin", "torontan", "tseram"], aliases: { "forest clearing": "forestCamp", "khandembe area": "khandembe" }, bearing: 20 }
  ),
  "kangchenjunga-circuit": itineraryRoute(
    "kangchenjunga-circuit",
    [
      { key: "pangpema", day: 11, alt: 5143, note: "North base camp, day hike", major: true },
      { key: "mirginLa", day: 15, alt: 4480, note: "Pass day" },
      { key: "oktang", day: 16, alt: 4730, note: "South base camp viewpoint, day hike", major: true },
    ],
    { major: ["ghunsa", "lhonak", "tseram", "yamphudin"], bearing: 20 }
  ),
  "tibet-everest-north-base-camp": itineraryRoute(
    "tibet-everest-north-base-camp",
    [
      { key: "yamdrok", day: 4, alt: 4441, note: "Lake on the drive" },
      { key: "everestNBC", day: 8, alt: 5200, note: "Morning walk", major: true },
    ],
    { major: ["shigatse", "oldTingri", "rongbuk"], aliases: { "shegar (new tingri)": "shegar" }, bearing: 200 }
  ),
  "tibet-kailash-kora": itineraryRoute(
    "tibet-kailash-kora",
    [{ key: "drolmaLa", day: 11, alt: 5630, note: "The pass", major: true }],
    { major: ["shigatse", "saga", "manasarovar", "darchen"], aliases: { "shegar (new tingri)": "shegar" }, bearing: 0 }
  ),
  "tibet-ganden-samye": itineraryRoute(
    "tibet-ganden-samye",
    [
      { key: "shugLa", day: 6, alt: 5250, note: "First pass", major: true },
      { key: "chituLa", day: 7, alt: 5150, note: "Second pass" },
    ],
    {
      major: ["ganden", "samye"],
      aliases: { "tsotup chu valley": "tsotup", "herders' pastures": "herders", "samye valley": "samyeValley" },
      bearing: 0,
    }
  ),
  "tibet-tingri-everest-trek": itineraryRoute(
    "tibet-tingri-everest-trek",
    [
      { key: "lamnaLa", day: 8, alt: 5150, note: "The pass", major: true },
      { key: "everestNBC", day: 11, alt: 5200, note: "Morning walk", major: true },
    ],
    { major: ["shigatse", "oldTingri", "rongbuk"], aliases: { "shegar (new tingri)": "shegar", "lamna valley": "lamnaValley", "rongbuk valley": "rongbukValley" }, bearing: 200 }
  ),
  "bhutan-druk-path": itineraryRoute(
    "bhutan-druk-path",
    [{ key: "phumeLa", day: 8, alt: 4200, note: "High point", major: true }],
    { major: ["jeleDzong", "jimilang", "phajoding", "thimphu"], bearing: 0 }
  ),
  "bhutan-jomolhari": itineraryRoute(
    "bhutan-jomolhari",
    [
      { key: "nyileLa", day: 8, alt: 4870, note: "First pass" },
      { key: "yaleLa", day: 10, alt: 4900, note: "Second pass", major: true },
    ],
    { major: ["jangothang", "lingshi", "thimphu"], bearing: 0 }
  ),
  "bhutan-laya-gasa": itineraryRoute(
    "bhutan-laya-gasa",
    [
      { key: "nyileLa", day: 8, alt: 4870, note: "First pass" },
      { key: "jareLa", day: 11, alt: 4785, note: "Pass" },
      { key: "shincheLa", day: 13, alt: 5000, note: "Highest pass", major: true },
    ],
    { major: ["jangothang", "lingshi", "laya", "gasa"], aliases: { "camping or guesthouse, gasa": "gasa" }, bearing: 0 }
  ),
  "bhutan-dagala-thousand-lakes": itineraryRoute("bhutan-dagala-thousand-lakes", [], {
    major: ["labatama", "thimphu"],
    aliases: { "genekha trailhead": "genekha" },
    bearing: 0,
  }),
  "bhutan-bumthang-owl": itineraryRoute("bhutan-bumthang-owl", [], {
    major: ["jakar", "kitiphu"],
    aliases: { "kitiphu ridge": "kitiphu" },
    bearing: 0,
  }),
  "bhutan-snowman": itineraryRoute(
    "bhutan-snowman",
    [
      { key: "shincheLa", day: 12, alt: 5000, note: "Pass" },
      { key: "ganglaKarchung", day: 18, alt: 5120, note: "Pass" },
      { key: "rinchenZoeLa", day: 27, alt: 5320, note: "Highest pass", major: true },
    ],
    { major: ["jangothang", "laya", "thanza", "nikkaChhu"], aliases: { "nikka chhu road head": "nikkaChhu" }, bearing: 0 }
  ),
};

export const getRoute = (trekId: string): TrekRoute | null => ROUTES[trekId] ?? null;
