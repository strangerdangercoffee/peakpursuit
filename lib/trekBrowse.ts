import type { Difficulty, Trek } from "@/data/treks/types";
import { ALL_TREKS, REGION_LIST } from "@/data/treks";
import { DIFFICULTY, getTrek, trekImageSrc } from "@/lib/treks";
import { interestFits } from "@/lib/trekQuiz";
import { trekSummaries, type TrekSummary } from "@/lib/homeTreks";

/**
 * Search, filters and sorting for the /treks page. Pure functions, so they can be checked
 * from a script (scripts/audit-treks-filters.ts) as well as used in the page.
 *
 * Logic: options inside one filter group are OR (Everest or Annapurna); groups are AND
 * (Everest and Moderate). Search matches trek names, regions and the villages on the route.
 */

export type LengthKey = "short" | "mid" | "long";
export type InterestKey = "culture" | "lakes" | "peak" | "quiet";
export type SortKey = "region" | "shortest" | "longest" | "price" | "priceHigh" | "easiest" | "hardest";

/** Peak Pursuit's classic treks: shown with a "Classic" label and the Classics toggle on /treks. */
export const CLASSICS = new Set([
  "ebc", "gokyo", "3passes",
  "annapurna-base-camp", "annapurna-poon-hill", "annapurna-circuit",
  "manaslu-circuit", "langtang-valley",
]);

export interface BrowseState {
  q: string;
  region: string[];
  level: Difficulty[];
  length: LengthKey[];
  interest: InterestKey[];
  /** Only show the classics. */
  classics: boolean;
  sort: SortKey;
}

export const EMPTY_STATE: BrowseState = { q: "", region: [], level: [], length: [], interest: [], classics: false, sort: "region" };

export const LEVELS = Object.keys(DIFFICULTY) as Difficulty[];

export const LENGTHS: { key: LengthKey; label: string; test: (days: number) => boolean }[] = [
  { key: "short", label: "Up to 7 days", test: (d) => d <= 7 },
  { key: "mid", label: "8 to 14 days", test: (d) => d >= 8 && d <= 14 },
  { key: "long", label: "15 days or more", test: (d) => d >= 15 },
];

/** Same definitions as the homepage quiz, so "quieter trails" means the same thing in both. */
export const INTERESTS: { key: InterestKey; label: string }[] = [
  { key: "culture", label: "Monasteries and village life" },
  { key: "lakes", label: "Glacier lakes and high passes" },
  { key: "quiet", label: "Quieter trails" },
  { key: "peak", label: "Summit climbs" },
];

export const SORTS: { key: SortKey; label: string }[] = [
  { key: "region", label: "By region" },
  { key: "shortest", label: "Fewest days first" },
  { key: "longest", label: "Most days first" },
  { key: "price", label: "Lowest price first" },
  { key: "priceHigh", label: "Highest price first" },
  { key: "easiest", label: "Easiest first" },
  { key: "hardest", label: "Hardest first" },
];

export interface BrowseItem {
  id: string;
  title: string;
  tagline: string;
  region: string;
  regionName: string;
  days: number;
  maxAlt: number;
  difficulty: Difficulty;
  price: number | null;
  partner: boolean;
  classic: boolean;
  img: string;
  imgAlt: string;
  imgPosition?: string;
  summary: TrekSummary;
  /** Lower-case, accent-free text that search runs against. */
  haystack: string;
  /** Position in the catalogue, for a stable "by region" order. */
  order: number;
}

/** Lower-case and strip accents, so "gokyo" finds "Gokyo" and "kanchenjunga" style typos are closer. */
export const fold = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function browseItems(): BrowseItem[] {
  const summaries = new Map(trekSummaries().map((s) => [s.id, s]));
  return ALL_TREKS.map((t: Trek, i) => {
    const r = REGION_LIST.find((x) => x.id === t.region);
    const places = t.itinerary.map((d) => d.title).join(" ");
    return {
      id: t.id,
      title: t.title,
      tagline: t.tagline,
      region: t.region,
      regionName: r?.name ?? t.region,
      days: t.days,
      maxAlt: t.maxAlt,
      difficulty: t.difficulty,
      price: t.price || null,
      partner: t.operator === "partner",
      classic: CLASSICS.has(t.id),
      img: trekImageSrc(t),
      imgAlt: t.hero?.alt ?? "",
      imgPosition: t.hero?.position,
      summary: summaries.get(t.id)!,
      haystack: fold([t.title, t.tagline, r?.name, r?.country, t.highlights.join(" "), places].join(" ")),
      order: i,
    };
  });
}

const fits = {
  q: (it: BrowseItem, q: string) => {
    const words = fold(q).split(" ").filter(Boolean);
    return words.every((w) => it.haystack.includes(w));
  },
  region: (it: BrowseItem, v: string[]) => !v.length || v.includes(it.region),
  level: (it: BrowseItem, v: Difficulty[]) => !v.length || v.includes(it.difficulty),
  length: (it: BrowseItem, v: LengthKey[]) => !v.length || v.some((k) => LENGTHS.find((l) => l.key === k)!.test(it.days)),
  interest: (it: BrowseItem, v: InterestKey[]) =>
    !v.length || v.some((k) => (k === "peak" ? it.summary.tags.includes("peak") : interestFits(it.summary, k))),
};

type Group = "region" | "level" | "length" | "interest";

/** Does this trek pass every filter, optionally ignoring one group (used for option counts)? */
export function matches(it: BrowseItem, s: BrowseState, ignore?: Group): boolean {
  return (
    (!s.classics || it.classic) &&
    fits.q(it, s.q) &&
    (ignore === "region" || fits.region(it, s.region)) &&
    (ignore === "level" || fits.level(it, s.level)) &&
    (ignore === "length" || fits.length(it, s.length)) &&
    (ignore === "interest" || fits.interest(it, s.interest))
  );
}

/** How many treks each option would show, given everything else that's selected. */
export function optionCounts(items: BrowseItem[], s: BrowseState) {
  const count = <K extends string>(group: Group, keys: K[]) =>
    Object.fromEntries(
      keys.map((k) => [k, items.filter((it) => matches(it, { ...s, [group]: [k] })).length])
    ) as Record<K, number>;
  return {
    region: count("region", REGION_LIST.map((r) => r.id)),
    level: count("level", LEVELS),
    length: count("length", LENGTHS.map((l) => l.key)),
    interest: count("interest", INTERESTS.map((i) => i.key)),
  };
}

const rank = (d: Difficulty) => DIFFICULTY[d].rank;

export function sortItems(list: BrowseItem[], sort: SortKey): BrowseItem[] {
  const by = (f: (a: BrowseItem, b: BrowseItem) => number) => [...list].sort((a, b) => f(a, b) || a.order - b.order);
  switch (sort) {
    case "shortest":
      return by((a, b) => a.days - b.days);
    case "longest":
      return by((a, b) => b.days - a.days);
    case "price":
      return by((a, b) => (a.price ?? Infinity) - (b.price ?? Infinity));
    case "priceHigh":
      // Treks without a published price go last either way.
      return by((a, b) => (b.price ?? -Infinity) - (a.price ?? -Infinity));
    case "easiest":
      return by((a, b) => rank(a.difficulty) - rank(b.difficulty) || a.days - b.days);
    case "hardest":
      return by((a, b) => rank(b.difficulty) - rank(a.difficulty) || b.days - a.days);
    default: {
      // By region: regions in catalogue order, easiest trek first inside each (as before).
      const regionIndex = (id: string) => REGION_LIST.findIndex((r) => r.id === id);
      return by((a, b) => regionIndex(a.region) - regionIndex(b.region) || rank(a.difficulty) - rank(b.difficulty));
    }
  }
}

/* ── URL ─────────────────────────────────────────────────────────────── */

const list = (v: string | null) => (v ? v.split(",").map((x) => x.trim()).filter(Boolean) : []);

/** Read filters from the address bar. Also accepts the older ?region=everest and the quiz's ?level=blue. */
export function stateFromParams(p: URLSearchParams): BrowseState {
  const regions = new Set(REGION_LIST.map((r) => r.id));
  const sort = p.get("sort") as SortKey | null;
  return {
    q: p.get("q") ?? "",
    region: list(p.get("region")).filter((r) => regions.has(r)),
    level: list(p.get("level")).filter((l): l is Difficulty => (LEVELS as string[]).includes(l)),
    length: list(p.get("length")).filter((l): l is LengthKey => LENGTHS.some((x) => x.key === l)),
    interest: list(p.get("interest")).filter((l): l is InterestKey => INTERESTS.some((x) => x.key === l)),
    classics: p.get("classics") === "1",
    sort: sort && SORTS.some((s) => s.key === sort) ? sort : "region",
  };
}

export function paramsFromState(s: BrowseState, keep: URLSearchParams): string {
  const p = new URLSearchParams(keep);
  const set = (k: string, v: string) => (v ? p.set(k, v) : p.delete(k));
  set("q", s.q.trim());
  set("region", s.region.join(","));
  set("level", s.level.join(","));
  set("length", s.length.join(","));
  set("interest", s.interest.join(","));
  set("classics", s.classics ? "1" : "");
  set("sort", s.sort === "region" ? "" : s.sort);
  const str = p.toString().replace(/%2C/g, ",");
  return str ? `?${str}` : "";
}

export const activeCount = (s: BrowseState) =>
  s.region.length + s.level.length + s.length.length + s.interest.length + (s.classics ? 1 : 0);

export { getTrek };
