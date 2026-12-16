import type { Difficulty } from "@/data/treks/types";
import { DIFFICULTY, DIFFICULTY_LEVELS } from "@/lib/difficulty";

/** 1–4 small peaks, filled up to the trek's level. Decorative: the label carries the meaning. */
export function DifficultyPeaks({ level }: { level: Difficulty }) {
  const rank = DIFFICULTY[level].rank;
  return (
    <svg className="diff-peaks" viewBox="0 0 46 12" width="46" height="12" aria-hidden="true" focusable="false">
      {Array.from({ length: DIFFICULTY_LEVELS }, (_, i) => (
        <path
          key={i}
          d={`M${i * 12} 11.5 L${i * 12 + 5} 1 L${i * 12 + 10} 11.5 Z`}
          className={i < rank ? "diff-peak-on" : "diff-peak-off"}
          strokeLinejoin="round"
        />
      ))}
    </svg>
  );
}

/** Difficulty pill: peaks + name, e.g. ▲▲▲△ Challenging. Screen readers hear "Challenging, level 3 of 4". */
export default function DifficultyBadge({ level, size }: { level: Difficulty; size?: "sm" }) {
  const d = DIFFICULTY[level];
  return (
    <span className={`difficulty-badge ${d.cls}${size === "sm" ? " difficulty-badge-sm" : ""}`}>
      <DifficultyPeaks level={level} />
      <span>{d.label}</span>
      <span className="sr-only">, level {d.rank} of {DIFFICULTY_LEVELS}</span>
    </span>
  );
}
