"use client";

/*
 * Metres/feet (and km/miles, °C/°F) for trek pages.
 *
 * - Data is stored in metric. Server HTML renders metric; on load we switch to the visitor's
 *   saved choice, or to imperial if their browser is set to the US (or Liberia / Myanmar).
 * - <UnitsToggle /> lets anyone switch. The choice is remembered in localStorage.
 * - <UnitText> converts measurements inside free text ("5,364m", "~8 km", "-15°C").
 */

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import { convertText, formatAlt, formatDist, type UnitSystem } from "./unitsCore";

export { convertText, formatAlt, formatDist, type UnitSystem };

const STORAGE_KEY = "pp-units";

interface Ctx {
  units: UnitSystem;
  setUnits: (u: UnitSystem) => void;
  alt: (m: number) => string;
  dist: (km: number) => string;
  text: (s: string) => string;
}

const UnitsContext = createContext<Ctx>({
  units: "metric",
  setUnits: () => {},
  alt: (m) => formatAlt(m, "metric"),
  dist: (km) => formatDist(km, "metric"),
  text: (s) => s,
});

function detect(): UnitSystem {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === "metric" || saved === "imperial") return saved;
  } catch {
    /* storage unavailable */
  }
  const langs = navigator.languages?.length ? navigator.languages : [navigator.language];
  const region = (langs[0] || "").split("-")[1]?.toUpperCase();
  return region === "US" || region === "LR" || region === "MM" ? "imperial" : "metric";
}

export function UnitsProvider({ children }: { children: ReactNode }) {
  const [units, setUnitsState] = useState<UnitSystem>("metric");

  useEffect(() => {
    setUnitsState(detect());
  }, []);

  const setUnits = useCallback((u: UnitSystem) => {
    setUnitsState(u);
    try {
      window.localStorage.setItem(STORAGE_KEY, u);
    } catch {
      /* storage unavailable */
    }
  }, []);

  const value = useMemo<Ctx>(
    () => ({
      units,
      setUnits,
      alt: (m) => formatAlt(m, units),
      dist: (km) => formatDist(km, units),
      text: (s) => convertText(s, units),
    }),
    [units, setUnits]
  );

  return <UnitsContext.Provider value={value}>{children}</UnitsContext.Provider>;
}

export const useUnits = () => useContext(UnitsContext);

/** Free text with any measurements converted. */
export function UnitText({ text }: { text: string }) {
  const { text: t } = useUnits();
  return <>{t(text)}</>;
}

export function UnitAlt({ m }: { m: number }) {
  const { alt } = useUnits();
  return <>{alt(m)}</>;
}

export function UnitDist({ km, prefix = "" }: { km: number; prefix?: string }) {
  const { dist } = useUnits();
  return <>{prefix}{dist(km)}</>;
}

/** Segmented "m | ft" switch. */
export function UnitsToggle({ className = "" }: { className?: string }) {
  const { units, setUnits } = useUnits();
  return (
    <div className={`units-toggle ${className}`} role="group" aria-label="Units">
      <button type="button" aria-pressed={units === "metric"} onClick={() => setUnits("metric")}>
        m
      </button>
      <button type="button" aria-pressed={units === "imperial"} onClick={() => setUnits("imperial")}>
        ft
      </button>
    </div>
  );
}
