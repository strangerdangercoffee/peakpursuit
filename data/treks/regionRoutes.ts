// Region maps (/regions/<id>): every trek in a region drawn on one map.
//
// APPROXIMATE. Like the Everest Base Camp route in routes.ts, each line joins villages,
// passes and summits with straight segments. Coordinates: Wikipedia where it lists them
// (Khumjung, Thame, Gokyo Ri, Island Peak, Lobuche, Mera Peak, Jiri, Ama Dablam), the EBC
// route's checked villages, and otherwise placed from the surrounding landmarks. Replace
// each `path` with a real GPS track (GPX from Raj, or OpenStreetMap) before launch.

export interface MapPlace {
  name: string;
  lat: number;
  lng: number;
  /** Show a name label on the region map. */
  label?: boolean;
  kind?: "village" | "pass" | "summit" | "airstrip";
}

export interface RegionMapData {
  regionId: string;
  places: Record<string, MapPlace>;
  /** Trek id → place keys in walking order (out and back). */
  paths: Record<string, string[]>;
  /** The area shown before any trek is picked: [[west, south], [east, north]]. */
  overview: [[number, number], [number, number]];
}

export const KHUMBU: Record<string, MapPlace> = {
  lukla: { name: "Lukla", lat: 27.6889, lng: 86.7306, label: true, kind: "airstrip" },
  phakding: { name: "Phakding", lat: 27.7406, lng: 86.7128 },
  namche: { name: "Namche Bazaar", lat: 27.8044, lng: 86.717, label: true },
  khumjung: { name: "Khumjung", lat: 27.8186, lng: 86.7225 },
  thame: { name: "Thame", lat: 27.828, lng: 86.651, label: true },
  lungden: { name: "Lungden", lat: 27.878, lng: 86.638 },
  renjoLa: { name: "Renjo La", lat: 27.948, lng: 86.663, label: true, kind: "pass" },
  tengboche: { name: "Tengboche", lat: 27.8361, lng: 86.7639 },
  phortse: { name: "Phortse", lat: 27.8456, lng: 86.7473 },
  pangboche: { name: "Pangboche", lat: 27.8564, lng: 86.7897 },
  amaDablamBC: { name: "Ama Dablam Base Camp", lat: 27.8638, lng: 86.816, label: true },
  dole: { name: "Dole", lat: 27.873, lng: 86.727 },
  machhermo: { name: "Machhermo", lat: 27.9003, lng: 86.7095 },
  gokyo: { name: "Gokyo", lat: 27.9532, lng: 86.6949, label: true },
  gokyoRi: { name: "Gokyo Ri", lat: 27.9611, lng: 86.6833, kind: "summit" },
  thagnak: { name: "Thangnak", lat: 27.944, lng: 86.717 },
  choLa: { name: "Cho La", lat: 27.963, lng: 86.751, label: true, kind: "pass" },
  dzongla: { name: "Dzongla", lat: 27.953, lng: 86.772 },
  dingboche: { name: "Dingboche", lat: 27.8923, lng: 86.8314, label: true },
  pheriche: { name: "Pheriche", lat: 27.8936, lng: 86.8199 },
  thukla: { name: "Thukla", lat: 27.9242, lng: 86.805 },
  lobuche: { name: "Lobuche", lat: 27.9481, lng: 86.8103 },
  lobucheHC: { name: "Lobuche East High Camp", lat: 27.958, lng: 86.801 },
  lobucheEast: { name: "Lobuche East", lat: 27.9625, lng: 86.795, label: true, kind: "summit" },
  gorakshep: { name: "Gorak Shep", lat: 27.9806, lng: 86.8286 },
  ebc: { name: "Everest Base Camp", lat: 28.0025, lng: 86.8528, label: true },
  kalapatthar: { name: "Kalapathar", lat: 27.9958, lng: 86.8284, kind: "summit" },
  kongmaLa: { name: "Kongma La", lat: 27.93, lng: 86.844, label: true, kind: "pass" },
  chhukung: { name: "Chhukung", lat: 27.9047, lng: 86.8706, label: true },
  chhukungRi: { name: "Chhukung Ri", lat: 27.921, lng: 86.873, kind: "summit" }, // estimated, on the ridge north of Chhukung
  imjaTsho: { name: "Imja Tsho", lat: 27.898, lng: 86.925 },
  islandBC: { name: "Island Peak Base Camp", lat: 27.918, lng: 86.915 },
  islandHC: { name: "Island Peak High Camp", lat: 27.921, lng: 86.926 }, // estimated, on the ridge above base camp
  islandPeak: { name: "Island Peak", lat: 27.9208, lng: 86.9352, label: true, kind: "summit" },
  // Southern approaches: the Jiri walk-in and the Hinku valley to Mera Peak.
  jiri: { name: "Jiri", lat: 27.633, lng: 86.233, label: true },
  shivalaya: { name: "Shivalaya", lat: 27.615, lng: 86.29 },
  bhandar: { name: "Bhandar", lat: 27.577, lng: 86.408 },
  sete: { name: "Sete", lat: 27.552, lng: 86.477 },
  lamjuraLa: { name: "Lamjura La", lat: 27.553, lng: 86.499, kind: "pass" },
  junbesi: { name: "Junbesi", lat: 27.5667, lng: 86.5333, label: true },
  nunthala: { name: "Nunthala", lat: 27.575, lng: 86.611 },
  bupsa: { name: "Bupsa", lat: 27.609, lng: 86.688 },
  khariLa: { name: "Khari La", lat: 27.625, lng: 86.702, kind: "pass" },
  surke: { name: "Surke", lat: 27.672, lng: 86.728 },
  paiya: { name: "Paiya", lat: 27.6386, lng: 86.737 },
  panggom: { name: "Panggom", lat: 27.634, lng: 86.779 },
  ningsow: { name: "Ningsow", lat: 27.646, lng: 86.81 },
  chhatraKhola: { name: "Chhatra Khola", lat: 27.66, lng: 86.835 },
  kothe: { name: "Kothe", lat: 27.7278, lng: 86.844 },
  hinkuThangnak: { name: "Thangnak (Hinku)", lat: 27.773, lng: 86.846 },
  khare: { name: "Khare", lat: 27.727, lng: 86.865 },
  meraBC: { name: "Mera Base Camp", lat: 27.718, lng: 86.868 },
  meraHC: { name: "Mera High Camp", lat: 27.714, lng: 86.871 },
  meraPeak: { name: "Mera Peak", lat: 27.7092, lng: 86.8683, label: true, kind: "summit" },
  thuliKharka: { name: "Thuli Kharka", lat: 27.69, lng: 86.795 },
  zatrwaLa: { name: "Zatrwa La", lat: 27.6807, lng: 86.776, kind: "pass" },
};

const toEbc = ["lukla", "phakding", "namche", "tengboche", "pangboche", "dingboche", "thukla", "lobuche", "gorakshep", "ebc"];
const ebcBack = ["gorakshep", "kalapatthar", "gorakshep", "lobuche", "thukla", "pheriche", "pangboche", "tengboche", "namche", "phakding", "lukla"];

export const REGION_MAPS: Record<string, RegionMapData> = {
  everest: {
    regionId: "everest",
    places: KHUMBU,
    overview: [[86.63, 27.67], [86.95, 28.01]],
    paths: {
      namche: ["lukla", "phakding", "namche", "khumjung", "namche", "phakding", "lukla"],
      amadablam: ["lukla", "phakding", "namche", "tengboche", "pangboche", "amaDablamBC", "pangboche", "tengboche", "namche", "phakding", "lukla"],
      gokyo: ["lukla", "phakding", "namche", "khumjung", "phortse", "dole", "machhermo", "gokyo", "gokyoRi", "gokyo", "machhermo", "dole", "namche", "phakding", "lukla"],
      ebc: [...toEbc, ...ebcBack],
      kalapathar: [...toEbc, ...ebcBack],
      renjola: ["lukla", "phakding", "namche", "thame", "lungden", "renjoLa", "gokyo", "gokyoRi", "gokyo", "machhermo", "dole", "namche", "phakding", "lukla"],
      jiri: ["jiri", "shivalaya", "bhandar", "sete", "lamjuraLa", "junbesi", "nunthala", "bupsa", "khariLa", "surke", "phakding", "namche", "tengboche", "pangboche", "dingboche", "thukla", "lobuche", "gorakshep", "ebc", ...ebcBack],
      chhukung: ["lukla", "phakding", "namche", "tengboche", "pangboche", "dingboche", "chhukung", "chhukungRi", "chhukung", "imjaTsho", "chhukung", "dingboche", "pangboche", "tengboche", "namche", "phakding", "lukla"],
      "3passes": ["lukla", "phakding", "namche", "thame", "lungden", "renjoLa", "gokyo", "gokyoRi", "gokyo", "thagnak", "choLa", "dzongla", "lobuche", "gorakshep", "ebc", "gorakshep", "lobuche", "kongmaLa", "chhukung", "dingboche", "pangboche", "tengboche", "namche", "phakding", "lukla"],
      chola: [...toEbc, "gorakshep", "lobuche", "dzongla", "choLa", "thagnak", "gokyo", "gokyoRi", "gokyo", "machhermo", "dole", "namche", "phakding", "lukla"],
      lobuche: [...toEbc, "gorakshep", "kalapatthar", "gorakshep", "lobuche", "lobucheHC", "lobucheEast", "lobucheHC", "lobuche", "thukla", "pheriche", "pangboche", "tengboche", "namche", "phakding", "lukla"],
      island: ["lukla", "phakding", "namche", "tengboche", "pangboche", "dingboche", "chhukung", "chhukungRi", "chhukung", "imjaTsho", "chhukung", "islandBC", "islandHC", "islandPeak", "islandBC", "chhukung", "dingboche", "pangboche", "tengboche", "namche", "phakding", "lukla"],
      mera: ["lukla", "surke", "paiya", "panggom", "ningsow", "chhatraKhola", "kothe", "hinkuThangnak", "khare", "meraBC", "meraHC", "meraPeak", "meraHC", "khare", "kothe", "thuliKharka", "zatrwaLa", "lukla"],
    },
  },
};

export const getRegionMap = (regionId: string): RegionMapData | null => REGION_MAPS[regionId] ?? null;

/** [lng, lat] line for one trek. */
export function trekLine(map: RegionMapData, trekId: string): [number, number][] {
  return (map.paths[trekId] ?? []).map((k) => {
    const p = map.places[k];
    if (!p) throw new Error(`Region map: unknown place "${k}" in ${trekId}`);
    return [p.lng, p.lat];
  });
}
