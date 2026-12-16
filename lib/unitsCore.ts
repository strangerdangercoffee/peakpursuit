// Unit conversion helpers (no React), shared by client components and server routes.
// Data is stored in metric; these format it for metric or imperial readers.

export type UnitSystem = "metric" | "imperial";

const FT_PER_M = 3.28084;
const MI_PER_KM = 0.621371;

const fmtInt = (n: number) => Math.round(n).toLocaleString("en-US");
const NBSP = "\u00A0";

/**
 * Metres to feet. Round thresholds like 3,000 m or 4,500 m are rounded to the nearest
 * 100 ft ("9,800 ft", not "9,843 ft"), since they were never that precise. Real heights
 * (5,545 m) are converted exactly.
 */
export function metresToFeet(m: number): string {
  const ft = m * FT_PER_M;
  return fmtInt(m % 500 === 0 ? Math.round(ft / 100) * 100 : ft);
}

export function formatAlt(m: number, units: UnitSystem): string {
  return units === "imperial" ? `${metresToFeet(m)}${NBSP}ft` : `${fmtInt(m)}${NBSP}m`;
}

export function formatDist(km: number, units: UnitSystem): string {
  if (units === "metric") return `${fmtInt(km)} km`;
  const mi = km * MI_PER_KM;
  return `${mi < 3 ? mi.toFixed(1) : fmtInt(mi)} mi`;
}

const num = (s: string) => Number(s.replace(/,/g, ""));

/** Converts every metric measurement inside a sentence. Metric text is returned unchanged. */
export function convertText(text: string, units: UnitSystem): string {
  if (units === "metric" || !text) return text;
  return (
    text
      // Ranges and single values in metres or kilometres: "5,364m", "8–10 km", "1,000 metres".
      .replace(
        /(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(?:\s?([–-])\s?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?))?\s?(km|kilometres|kilometers|m|metres|meters)\b(?![²³])/g,
        (_all, a: string, dash: string | undefined, b: string | undefined, unit: string) => {
          const isKm = unit.startsWith("k");
          const conv = (v: string) =>
            isKm
              ? (() => {
                  const mi = num(v) * MI_PER_KM;
                  return mi < 3 ? mi.toFixed(1) : fmtInt(mi);
                })()
              : metresToFeet(num(v));
          const label = isKm ? "mi" : "ft";
          return b ? `${conv(a)}${dash}${conv(b)}${NBSP}${label}` : `${conv(a)}${NBSP}${label}`;
        }
      )
      // Temperatures, unless °F is already given next to them ("-15°C / 5°F").
      .replace(/(-?\d+(?:\.\d+)?)\s?°C(?!\s*\/\s*-?\d+\s?°F)/g, (_all, c: string) => `${Math.round(Number(c) * 1.8 + 32)}°F`)
      .replace(/(-?\d+(?:\.\d+)?)\s?°C\s*\/\s*(-?\d+\s?°F)/g, "$2")
  );
}

