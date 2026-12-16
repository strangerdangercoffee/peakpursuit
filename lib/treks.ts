import { ALL_TREKS, REGION_LIST } from "@/data/treks";
import type { Region, Trek } from "@/data/treks/types";

export { DIFFICULTY } from "./difficulty";
import { DIFFICULTY } from "./difficulty";

export const num = (n: number) => Number(n).toLocaleString("en-US");
export const altLabel = (m: number) => `${num(m)}m`;
export const priceLabel = (t: Trek) => (t.price ? `$${num(t.price)}` : "Ask for quote");
export const pad2 = (n: number) => (n < 10 ? "0" : "") + n;

export { hoursLabel, totalWalk, walkHours } from "./walking";

export const getTrek = (id: string): Trek | null => ALL_TREKS.find((t) => t.id === id) ?? null;
export const getRegion = (id: string): Region | null => REGION_LIST.find((r) => r.id === id) ?? null;

// Treks of one region: easiest first, otherwise in the order they were written.
export function treksOf(regionId: string): Trek[] {
  return ALL_TREKS.map((t, i) => ({ t, i }))
    .filter((x) => x.t.region === regionId)
    .sort((a, b) => DIFFICULTY[a.t.difficulty].rank - DIFFICULTY[b.t.difficulty].rank || a.i - b.i)
    .map((x) => x.t);
}

export interface RegionGroup {
  id: string;
  info: Region;
  treks: Trek[];
}

// Regions that actually have treks, in display order.
export function regionGroups(): RegionGroup[] {
  return REGION_LIST.map((r) => ({ id: r.id, info: r, treks: treksOf(r.id) })).filter((r) => r.treks.length);
}

// Small inline SVG usable as an <img src> when there is no photo.
export function placeholderUri(label: string): string {
  const esc = (s: string) => s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c] as string));
  const svg =
    '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="420" viewBox="0 0 640 420">' +
    '<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1A3F6F"/><stop offset="1" stop-color="#071526"/></linearGradient></defs>' +
    '<rect width="640" height="420" fill="url(#g)"/>' +
    '<path d="M0 340 L150 200 L230 270 L360 120 L500 280 L560 230 L640 320 V420 H0Z" fill="#0D2137" opacity=".8"/>' +
    '<text x="320" y="390" text-anchor="middle" font-family="Georgia,serif" font-size="30" fill="#F59547">' +
    esc(label || "") +
    "</text></svg>";
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

// Image used for a trek when picking it in the booking flow.
export function trekImageSrc(t: Trek): string {
  const r = getRegion(t.region);
  return t.hero?.src || r?.hero?.src || placeholderUri(r?.name || t.title);
}

// ── Trek pages (/treks/[slug]) ──

/** URL slug for a trek's own page, e.g. "Everest Base Camp" → "everest-base-camp". */
export const trekSlug = (t: Trek): string =>
  t.title.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

/**
 * Treks that already have their own page. Rolling out region by region: add ids here as each
 * trek gets its route map, overview headline, safety points and FAQs.
 */
export const TREK_PAGES_LIVE: string[] = ["ebc", "gokyo", "3passes", "namche", "amadablam", "renjola", "chola", "chhukung", "jiri", "kalapathar", "lobuche", "island", "mera",
  "annapurna-poon-hill", "annapurna-mardi-himal", "annapurna-khopra-ridge", "annapurna-base-camp", "annapurna-circuit", "annapurna-tilicho-lake",
  "langtang-valley", "langtang-gosaikunda-helambu", "langtang-gosaikunda", "langtang-tamang-heritage", "langtang-ganja-la",
  "manaslu-circuit", "manaslu-tsum-valley", "manaslu-base-camp", "manaslu-circuit-tsum-valley",
  "makalu-base-camp", "makalu-base-camp-express", "makalu-sherpani-col-amphu-labtsa",
  "kangchenjunga-north-base-camp", "kangchenjunga-south-base-camp", "kangchenjunga-circuit",
  "tibet-everest-north-base-camp", "tibet-kailash-kora", "tibet-ganden-samye", "tibet-tingri-everest-trek",
  "bhutan-druk-path", "bhutan-jomolhari", "bhutan-laya-gasa", "bhutan-dagala-thousand-lakes", "bhutan-bumthang-owl", "bhutan-snowman"];

export const hasTrekPage = (t: Trek): boolean => TREK_PAGES_LIVE.includes(t.id);
export const trekPath = (t: Trek): string => `/treks/${trekSlug(t)}`;
export const getTrekBySlug = (slug: string): Trek | null => ALL_TREKS.find((t) => trekSlug(t) === slug) ?? null;

/** Link for a trek: its own page if it has one, otherwise its card on /treks. */
export const trekHref = (t: Trek): string => (hasTrekPage(t) ? trekPath(t) : `/treks?trek=${encodeURIComponent(t.id)}`);

/**
 * Treks most like this one, for the "Similar treks" row: same region first, then
 * similar difficulty, length and style (shared tags).
 */
export function similarTreks(t: Trek, n = 3): Trek[] {
  const score = (o: Trek) => {
    let s = 0;
    if (o.region === t.region) s += 3;
    const dd = Math.abs(DIFFICULTY[o.difficulty].rank - DIFFICULTY[t.difficulty].rank);
    s += dd === 0 ? 2 : dd === 1 ? 1 : 0;
    if (Math.abs(o.days - t.days) <= 3) s += 1;
    s += o.tags.filter((tag) => t.tags.includes(tag)).length;
    return s;
  };
  return ALL_TREKS.filter((o) => o.id !== t.id)
    .map((o, i) => ({ o, i, s: score(o) }))
    .sort((a, b) => b.s - a.s || a.i - b.i)
    .slice(0, n)
    .map((x) => x.o);
}

/**
 * The highest point's name, short enough for a label: drops notes in brackets that carry a
 * height ("(about 4,600 m)", "(the optional Kalapathar viewpoint, about 5,545 m, is higher)")
 * and anything after ", " ("Kalapathar, above Everest Base Camp" → "Kalapathar").
 * Commas inside numbers (4,600) are left alone.
 */
export const maxAltShort = (t: Pick<Trek, "maxAltName">): string =>
  (t.maxAltName || "")
    .replace(/\s*\([^)]*\d[^)]*\)/g, "")
    .split(/,\s/)[0]
    .trim();
