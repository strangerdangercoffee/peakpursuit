import type { Difficulty } from "@/data/treks/types";

/**
 * Peak Pursuit's 4-level trek difficulty scale (Dec 2026). Replaces the ski-slope
 * symbols (green circle → double black diamond), which only skiers read at a glance.
 * Each level is shown as 1–4 small peaks plus a plain-English name; see DifficultyBadge.
 * The keys stay the same as before, so the trek data doesn't change.
 */
export const DIFFICULTY: Record<
  Difficulty,
  { rank: number; label: string; desc: string; cls: string; text: string }
> = {
  green: {
    rank: 1,
    label: "Easy-going",
    desc: "Shorter days on good trails, mostly below 4,000 m. Good for anyone who walks regularly.",
    cls: "diff-1",
    text: "Easy-going (level 1 of 4)",
  },
  blue: {
    rank: 2,
    label: "Moderate",
    desc: "5–6 hours a day with some steep climbs, often up to 4,000–5,000 m. Regular hikers do well.",
    cls: "diff-2",
    text: "Moderate (level 2 of 4)",
  },
  black: {
    rank: 3,
    label: "Challenging",
    desc: "Long days at high altitude, often above 5,000 m, on rough trail. You need strong fitness.",
    cls: "diff-3",
    text: "Challenging (level 3 of 4)",
  },
  double: {
    rank: 4,
    label: "Expedition",
    desc: "The hardest routes: glaciated high passes or a summit, sometimes with crampons and an ice axe. For people with high-altitude treks behind them.",
    cls: "diff-4",
    text: "Expedition (level 4 of 4)",
  },
};

export const DIFFICULTY_LEVELS = 4;
