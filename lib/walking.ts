// Walking hours from itinerary text. No catalogue imports, so client components can use it.

import type { Trek } from "@/data/treks/types";

/**
 * Walking hours in a day's duration text, adding up every "a–b hrs" in it
 * ("2–3 hrs climb + 5–6 hrs descent" is 7–9). Flights in minutes don't count.
 * Null when the day has no walking (a flight day).
 */
export function walkHours(duration: string): { lo: number; hi: number } | null {
  let lo = 0;
  let hi = 0;
  // Drives and flights don't count as walking: "1.5 hrs drive, 2–3 hrs trek" is 2–3.
  for (const part of duration.split(/,|\+|\bthen\b|\(/)) {
    if (/\b(drive|jeep|flight|bus|transfer)\b/i.test(part)) continue;
    for (const m of part.matchAll(/(\d+(?:\.\d+)?)(?:\s*[–-]\s*(\d+(?:\.\d+)?))?\s*hrs?\b/g)) {
      lo += Number(m[1]);
      hi += Number(m[2] ?? m[1]);
    }
  }
  return hi > 0 ? { lo, hi } : null;
}

export const hoursLabel = (h: { lo: number; hi: number }) => (h.lo === h.hi ? `${h.hi} ${h.hi === 1 ? "hr" : "hrs"}` : `${h.lo}–${h.hi} hrs`);

/** Total walking time for a trek, rounded out to the nearest 5 hours, and how many days have walking. */
export function totalWalk(t: Pick<Trek, "itinerary">): { lo: number; hi: number; days: number } | null {
  const days = t.itinerary.map((d) => walkHours(d.duration)).filter((h): h is { lo: number; hi: number } => h != null);
  if (!days.length) return null;
  const lo = days.reduce((a, h) => a + h.lo, 0);
  const hi = days.reduce((a, h) => a + h.hi, 0);
  return { lo: Math.floor(lo / 5) * 5, hi: Math.ceil(hi / 5) * 5, days: days.length };
}
