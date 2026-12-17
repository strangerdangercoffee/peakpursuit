// "Find your trek" quiz: how answers map to treks. Shared by the quiz on the homepage and
// scripts/audit-quiz.ts, which runs every combination of answers to check the results make sense.
import type { Difficulty } from "@/data/treks/types";
import { DIFFICULTY } from "@/lib/difficulty";
import type { TrekSummary } from "@/lib/homeTreks";

export type Length = "short" | "mid" | "long";
export type Interest = "peaks" | "summit" | "lakes" | "classics" | "quiet" | "culture" | "any";
export type QuizAnswers = { length: Length; level: Difficulty; interests: Interest[] };

export const DAYS: Record<Length, [number, number]> = { short: [0, 9], mid: [10, 14], long: [15, 99] };

/** The trip length each answer most likely means. On a tie, the trek closest to it wins. */
const IDEAL_DAYS: Record<Length, number> = { short: 7, mid: 12, long: 19 };

export const INTEREST_REASON: Record<Exclude<Interest, "any">, string> = {
  peaks: "Close-up views of 8,000 m peaks",
  summit: "A summit day of your own",
  lakes: "Glacier lakes and high passes",
  classics: "One of the great classic routes",
  quiet: "Quiet trails",
  culture: "Monasteries and local culture",
};

/** The line shown on a result for one interest. Peak climbs and walk-up summits read differently. */
export function interestReason(t: TrekSummary, i: Exclude<Interest, "any">): string {
  if (i === "summit") return t.tags.includes("peak") ? "A true peak climb, roped up with your guide" : "A summit day, no climbing gear needed";
  return INTEREST_REASON[i];
}

/**
 * "The world's highest peaks": treks that get you close to 8,000 m mountains. That's every trek in the
 * Everest, Makalu, Kangchenjunga, Manaslu and Annapurna regions, plus the Tibet treks to Everest's north side.
 * Langtang, Bhutan and the other Tibet treks have big mountains, but none of the 8,000 m giants up close.
 */
const PEAK_REGIONS = ["everest", "makalu", "kangchenjunga", "manaslu", "annapurna"];
const PEAK_EXTRA = new Set(["tibet-everest-north-base-camp", "tibet-tingri-everest-trek"]);

/**
 * "Trails without the crowds". Everest-region treks share the busy Lukla trail, so only these count:
 * Three High Passes, Renjo La and Mera Peak spend most of their days off it.
 */
const QUIET_EVEREST = new Set(["3passes", "renjola", "mera"]);

export function interestFits(t: TrekSummary, i: Interest): boolean {
  switch (i) {
    case "peaks":
      return PEAK_REGIONS.includes(t.region) || PEAK_EXTRA.has(t.id);
    case "summit":
      // Peak climbs (Island Peak, Lobuche, Mera) plus treks built around a walk-up summit (Kalapathar, Chhukung Ri).
      return t.tags.includes("peak") || /\bsummit\b/i.test(t.title);
    case "classics":
      return t.classic;
    case "lakes":
      return t.tags.includes("pass") || /lake|gokyo|tilicho|gosaikunda/i.test(t.title);
    case "quiet":
      if (t.busy) return false;
      if (t.region === "everest") return QUIET_EVEREST.has(t.id);
      return t.tags.includes("remote") || ["makalu", "kangchenjunga", "manaslu"].includes(t.region);
    case "culture":
      return t.tags.includes("cultural") || t.tags.includes("pilgrimage") || ["bhutan", "tibet"].includes(t.region);
    default:
      return false;
  }
}

/** Days outside the range they picked (0 if it fits). */
const daysOff = (t: TrekSummary, len: Length) => {
  const [lo, hi] = DAYS[len];
  return t.days < lo ? lo - t.days : t.days > hi ? t.days - hi : 0;
};

/**
 * Score a trek against the answers. A perfect length, a perfect level and each picked interest are worth 3 points
 * each, so a trek that fits everything wins. Being one level or a few days off costs a little; being two or more
 * levels off costs a lot, because that's about fitness and safety, not taste.
 */
export function score(t: TrekSummary, a: QuizAnswers): number {
  let s = 0;
  const off = daysOff(t, a.length);
  s += off === 0 ? 3 : 1.5 - Math.min(4.5, off / 3); // any day outside their range costs more than our tie bonus
  const gap = Math.abs(DIFFICULTY[t.difficulty].rank - DIFFICULTY[a.level].rank);
  // Being far off on difficulty matters more than length or interests: it's about fitness and safety. Two levels
  // off has to outweigh even a trek that fits every interest they picked.
  s += [3, 1, -14, -18][gap];
  const picked = a.interests.filter((i) => i !== "any");
  const hits = picked.filter((i) => interestFits(t, i)).length;
  s += hits * 3;
  if (picked.length > 1 && hits === picked.length) s += 1; // fits everything they picked
  // Asked for quiet trails: busy routes drop down the list. Not when they also asked for the classics,
  // which are busy by nature; there the classic still counts and simply won't say "quiet".
  if (picked.includes("quiet") && !picked.includes("classics") && t.busy) s -= 4;
  if (t.operator === "peakpursuit") s += 0.5; // treks we run ourselves come first on a tie
  // Then the trek closest to the length they most likely meant, so ties don't simply go to whichever
  // trek comes first in the data files (that kept Annapurna Base Camp and Island Peak out of every result).
  s -= Math.min(0.3, Math.abs(t.days - IDEAL_DAYS[a.length]) * 0.03);
  return s;
}

/**
 * Best n treks. When scores are (nearly) tied, prefer a region not shown yet, so three equally good
 * matches show the range (say Manaslu, Makalu and Everest) instead of three treks in one valley.
 */
export function rankTreks(treks: TrekSummary[], a: QuizAnswers, n = 3, random: () => number = Math.random): TrekSummary[] {
  // "Surprise me": a little shake among the near-ties, so it really does surprise. The audit passes a fixed `random`.
  const surprise = !a.interests.some((i) => i !== "any");
  const sorted = [...treks]
    .map((t) => ({ t, s: score(t, a) + (surprise ? random() * 0.5 : 0) }))
    .sort((x, y) => y.s - x.s);
  const out: { t: TrekSummary; s: number }[] = [];
  while (out.length < n && sorted.length) {
    const best = sorted[0].s;
    const seen = new Set(out.map((o) => o.t.region));
    const i = sorted.findIndex((o) => o.s >= best - 0.5 && !seen.has(o.t.region));
    out.push(sorted.splice(i >= 0 ? i : 0, 1)[0]);
  }
  return out.map((o) => o.t);
}

/** How this trek lines up with each answer, shown on the top match. `fit` is false for near-misses. */
export function reasons(t: TrekSummary, a: QuizAnswers): { text: string; fit: boolean }[] {
  const out: { text: string; fit: boolean }[] = [];
  const off = daysOff(t, a.length);
  if (off === 0) out.push({ text: `${t.days} days, so it fits your time`, fit: true });
  else
    out.push({
      text: `${t.days} days: ${off <= 3 ? "a little " : ""}${t.days > DAYS[a.length][1] ? "longer" : "shorter"} than you planned`,
      fit: false,
    });
  const diff = DIFFICULTY[t.difficulty].rank - DIFFICULTY[a.level].rank;
  const label = DIFFICULTY[t.difficulty].label;
  if (diff === 0) out.push({ text: `${label}, right at your adventure level`, fit: true });
  else if (diff > 0) out.push({ text: `${label}: ${diff === 1 ? "one step" : "a lot"} more adventure than you picked`, fit: false });
  else out.push({ text: `${label}: ${diff === -1 ? "a little" : "much"} gentler than you picked`, fit: false });
  for (const i of a.interests) if (i !== "any" && interestFits(t, i)) out.push({ text: interestReason(t, i), fit: true });
  return out;
}

/** True when the trek fits their length and level exactly (used to say so when nothing does). */
export function fitsExactly(t: TrekSummary, a: QuizAnswers): boolean {
  return daysOff(t, a.length) === 0 && t.difficulty === a.level;
}
