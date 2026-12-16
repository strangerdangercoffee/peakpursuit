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
  /** Metres. Only needed for places used as a trek's start or finish without a night there. */
  alt?: number;
}

export interface RegionMapData {
  regionId: string;
  places: Record<string, MapPlace>;
  /** Trek id → place keys in walking order (out and back). */
  paths: Record<string, string[]>;
  /** The area shown before any trek is picked: [[west, south], [east, north]]. */
  overview: [[number, number], [number, number]];
  /** Place keys whose labels win when labels overlap, most important first. */
  labelPriority?: string[];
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

// Annapurna. Wikipedia coordinates for Pokhara, Ghorepani, Poon Hill, Ghandruk, Besisahar,
// Thorong La, Muktinath, Jomsom, Tilicho Lake, the Annapurna Sanctuary (ABC) and the summits of
// Machhapuchhre and Mardi Himal. Every other stop is ESTIMATED from those points along the
// valley or ridge it sits on; replace with GPS tracks before launch.
export const ANNAPURNA: Record<string, MapPlace> = {
  pokhara: { name: "Pokhara", lat: 28.2083, lng: 83.9889, label: true },
  nayapul: { name: "Nayapul", lat: 28.2725, lng: 83.7455, alt: 1070 },
  tikhedhunga: { name: "Tikhedhunga", lat: 28.326, lng: 83.732, alt: 1540 },
  ulleri: { name: "Ulleri", lat: 28.345, lng: 83.723 },
  ghorepani: { name: "Ghorepani", lat: 28.3986, lng: 83.6992, label: true },
  poonHill: { name: "Poon Hill", lat: 28.4, lng: 83.6895, label: true, kind: "summit" },
  tadapani: { name: "Tadapani", lat: 28.387, lng: 83.768 },
  ghandruk: { name: "Ghandruk", lat: 28.377, lng: 83.807, label: true, alt: 1940 },
  dobato: { name: "Dobato", lat: 28.416, lng: 83.759 },
  muldai: { name: "Muldai viewpoint", lat: 28.42, lng: 83.747, kind: "summit" },
  khopra: { name: "Khopra Danda", lat: 28.457, lng: 83.717, label: true },
  khayerLake: { name: "Khayer Lake", lat: 28.489, lng: 83.736, label: true },
  swanta: { name: "Swanta", lat: 28.425, lng: 83.671 },
  chomrong: { name: "Chomrong", lat: 28.415, lng: 83.818, label: true },
  jhinuDanda: { name: "Jhinu Danda", lat: 28.4, lng: 83.827 },
  bamboo: { name: "Bamboo", lat: 28.454, lng: 83.848 },
  himalaya: { name: "Himalaya", lat: 28.47, lng: 83.86 },
  deurali: { name: "Deurali", lat: 28.488, lng: 83.872 },
  mbc: { name: "Machhapuchhre Base Camp", lat: 28.507, lng: 83.882, label: true },
  abc: { name: "Annapurna Base Camp", lat: 28.53, lng: 83.878, label: true },
  kande: { name: "Kande", lat: 28.278, lng: 83.813, alt: 1770 },
  pritamDeurali: { name: "Pritam Deurali", lat: 28.308, lng: 83.814 },
  forestCamp: { name: "Forest Camp", lat: 28.348, lng: 83.853 },
  lowCamp: { name: "Low Camp", lat: 28.375, lng: 83.87 },
  badalDanda: { name: "Badal Danda", lat: 28.39, lng: 83.882 },
  highCamp: { name: "High Camp", lat: 28.405, lng: 83.896 },
  mardiView: { name: "Mardi Himal Upper Viewpoint", lat: 28.44, lng: 83.91, label: true, kind: "summit" },
  siding: { name: "Siding", lat: 28.335, lng: 83.905, alt: 1750 },
  besisahar: { name: "Besisahar", lat: 28.2311, lng: 84.3775 },
  jagat: { name: "Jagat", lat: 28.364, lng: 84.394 },
  dharapani: { name: "Dharapani", lat: 28.513, lng: 84.36 },
  chame: { name: "Chame", lat: 28.55, lng: 84.24, label: true },
  lowerPisang: { name: "Lower Pisang", lat: 28.611, lng: 84.158 },
  ghyaru: { name: "Ghyaru", lat: 28.628, lng: 84.115 },
  ngawal: { name: "Ngawal", lat: 28.64, lng: 84.073 },
  braga: { name: "Braga", lat: 28.66, lng: 84.038 },
  manang: { name: "Manang", lat: 28.667, lng: 84.017, label: true },
  khangsar: { name: "Khangsar", lat: 28.665, lng: 83.97 },
  tilichoBC: { name: "Tilicho Base Camp", lat: 28.683, lng: 83.897 },
  tilichoLake: { name: "Tilicho Lake", lat: 28.6917, lng: 83.8528, label: true },
  yakKharka: { name: "Yak Kharka", lat: 28.706, lng: 83.995 },
  thorongPhedi: { name: "Thorong Phedi", lat: 28.776, lng: 83.96 },
  thorongLa: { name: "Thorong La", lat: 28.7935, lng: 83.9388, label: true, kind: "pass" },
  muktinath: { name: "Muktinath", lat: 28.8171, lng: 83.8717, label: true },
  jomsom: { name: "Jomsom", lat: 28.7833, lng: 83.7306, label: true, kind: "airstrip" },
};

const toEbc = ["lukla", "phakding", "namche", "tengboche", "pangboche", "dingboche", "thukla", "lobuche", "gorakshep", "ebc"];
const ebcBack = ["gorakshep", "kalapatthar", "gorakshep", "lobuche", "thukla", "pheriche", "pangboche", "tengboche", "namche", "phakding", "lukla"];

export const REGION_MAPS: Record<string, RegionMapData> = {
  everest: {
    regionId: "everest",
    places: KHUMBU,
    overview: [[86.63, 27.67], [86.95, 28.01]],
    labelPriority: ["ebc", "gokyo", "namche", "lukla", "islandPeak", "meraPeak", "jiri"],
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
  annapurna: {
    regionId: "annapurna",
    places: ANNAPURNA,
    overview: [[83.66, 28.25], [84.42, 28.84]],
    labelPriority: ["abc", "thorongLa", "poonHill", "manang", "tilichoLake", "ghorepani", "ghandruk", "mardiView", "khopra", "jomsom", "chomrong", "muktinath"],
    paths: {
      "annapurna-poon-hill": ["nayapul", "tikhedhunga", "ulleri", "ghorepani", "poonHill", "ghorepani", "tadapani", "ghandruk"],
      "annapurna-mardi-himal": ["kande", "pritamDeurali", "forestCamp", "lowCamp", "badalDanda", "highCamp", "mardiView", "highCamp", "badalDanda", "lowCamp", "siding"],
      "annapurna-khopra-ridge": ["nayapul", "ghandruk", "tadapani", "dobato", "muldai", "khopra", "khayerLake", "khopra", "swanta", "ghorepani", "poonHill", "ghorepani", "ulleri", "tikhedhunga"],
      "annapurna-base-camp": ["nayapul", "ghandruk", "chomrong", "bamboo", "himalaya", "deurali", "mbc", "abc", "mbc", "deurali", "himalaya", "bamboo", "chomrong", "jhinuDanda", "nayapul"],
      "annapurna-circuit": ["jagat", "dharapani", "chame", "lowerPisang", "ghyaru", "ngawal", "braga", "manang", "yakKharka", "thorongPhedi", "thorongLa", "muktinath", "jomsom"],
      "annapurna-tilicho-lake": ["jagat", "dharapani", "chame", "lowerPisang", "ghyaru", "ngawal", "manang", "khangsar", "tilichoBC", "tilichoLake", "tilichoBC", "khangsar", "yakKharka", "thorongPhedi", "thorongLa", "muktinath", "jomsom"],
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
