// Route maps for trek pages: overnight stops and the line drawn on the 3D map.
//
// Coordinates checked Dec 2026 against Wikipedia / Wikivoyage / GeoNames (Phakding is
// approximate). The route LINE joins villages in straight segments, so it is approximate:
// replace `path` with a real GPS track (GPX from Raj's phone, or OpenStreetMap) before launch.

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
};

export const getRoute = (trekId: string): TrekRoute | null => ROUTES[trekId] ?? null;
