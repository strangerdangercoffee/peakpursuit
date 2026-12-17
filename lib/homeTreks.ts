// Slim trek summaries for the homepage (cards and the "Find your trek" quiz), built on the
// server so the full catalogue never ships to the browser.
import type { Difficulty, Operator, TrekTag } from "@/data/treks/types";
import { ALL_TREKS, REGION_LIST } from "@/data/treks";
import { num, trekHref, trekImageSrc } from "@/lib/treks";

/**
 * The busiest routes: the main Everest corridor from Lukla, the classic Annapurna treks and the Tibet road to
 * Everest North Base Camp. The quiz keeps these out of "Trails without the crowds" results.
 */
const BUSY_TREKS = new Set([
  "namche", "amadablam", "ebc", "kalapathar", "chhukung", "island", "lobuche",
  "annapurna-poon-hill", "annapurna-base-camp", "annapurna-circuit",
  "tibet-everest-north-base-camp",
]);

/** Peak Pursuit's classic treks: the "Classic" label and Classics toggle on /treks, and "The famous classics" in the quiz. */
export const CLASSICS = new Set([
  "ebc", "gokyo", "3passes",
  "annapurna-base-camp", "annapurna-poon-hill", "annapurna-circuit",
  "manaslu-circuit", "langtang-valley",
]);

export interface TrekSummary {
  id: string;
  title: string;
  tagline: string;
  href: string;
  img: string;
  imgPosition?: string;
  days: number;
  maxAlt: string;
  difficulty: Difficulty;
  price: string | null;
  region: string;
  regionName: string;
  tags: TrekTag[];
  operator: Operator;
  /** One of the busiest routes (see BUSY_TREKS). */
  busy: boolean;
  /** One of the classics (see CLASSICS). */
  classic: boolean;
}

export function trekSummaries(): TrekSummary[] {
  return ALL_TREKS.map((t) => ({
    id: t.id,
    title: t.title,
    tagline: t.tagline,
    href: trekHref(t),
    img: trekImageSrc(t),
    imgPosition: t.hero?.position,
    days: t.days,
    maxAlt: `${num(t.maxAlt)} m`,
    difficulty: t.difficulty,
    price: t.price ? `$${num(t.price)}` : null,
    region: t.region,
    regionName: REGION_LIST.find((r) => r.id === t.region)?.name ?? t.region,
    tags: t.tags,
    operator: t.operator,
    busy: BUSY_TREKS.has(t.id),
    classic: CLASSICS.has(t.id),
  }));
}

export interface RegionSummary {
  id: string;
  name: string;
  country: string;
  count: number;
}

export function regionSummaries(): RegionSummary[] {
  return REGION_LIST.map((r) => ({
    id: r.id,
    name: r.name,
    country: r.country,
    count: ALL_TREKS.filter((t) => t.region === r.id).length,
  }));
}
