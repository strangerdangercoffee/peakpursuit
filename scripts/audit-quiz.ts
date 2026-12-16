// Checks the "Find your trek" quiz against every combination of answers.
// Run: node scripts/run-ts.cjs scripts/audit-quiz.ts
import { trekSummaries } from "@/lib/homeTreks";
import { DAYS, type Interest, type Length, type QuizAnswers, interestFits, rankTreks, score } from "@/lib/trekQuiz";
import { DIFFICULTY } from "@/lib/difficulty";
import type { Difficulty } from "@/data/treks/types";

const treks = trekSummaries();
const LENGTHS: Length[] = ["short", "mid", "long"];
const LEVELS: Difficulty[] = ["green", "blue", "black", "double"];
const BASE: Interest[] = ["peaks", "summit", "lakes", "classics", "quiet", "culture"];
const SETS: Interest[][] = [["any"]];
for (let m = 1; m < 1 << BASE.length; m++) SETS.push(BASE.filter((_, i) => m & (1 << i)));

const fitsLen = (d: number, l: Length) => d >= DAYS[l][0] && d <= DAYS[l][1];
const gap = (t: (typeof treks)[0], l: Difficulty) => Math.abs(DIFFICULTY[t.difficulty].rank - DIFFICULTY[l].rank);
const hits = (t: (typeof treks)[0], a: QuizAnswers) => a.interests.filter((i) => i !== "any" && interestFits(t, i)).length;

let combos = 0;
const problems: string[] = [];
for (const length of LENGTHS)
  for (const level of LEVELS)
    for (const interests of SETS) {
      combos++;
      const a: QuizAnswers = { length, level, interests };
      const [top, ...rest] = rankTreks(treks, a, 3, () => 0);
      const label = `${length}/${level}/${interests.join("+")}`;
      // 1. A trek that fits length, level and every pick exists, but isn't the top match.
      const perfect = treks.filter((t) => fitsLen(t.days, length) && gap(t, level) === 0 && hits(t, a) === interests.filter((i) => i !== "any").length);
      if (perfect.length && !perfect.includes(top)) problems.push(`${label}: top is ${top.id}, but ${perfect.map((t) => t.id).join(", ")} fit everything`);
      // 2. Asked for quiet, got a busy trek anywhere in the top 3.
      if (interests.includes("quiet") && !interests.includes("classics")) for (const t of [top, ...rest]) if (t.busy) problems.push(`${label}: busy ${t.id} in results`);
      // 3. Top match is 2+ levels away from what they picked.
      if (gap(top, level) >= 2) problems.push(`${label}: top ${top.id} is ${top.difficulty}, two or more levels from ${level}`);
      // 4. Top match fits none of their picks, when some trek fits a pick at the right length and level.
      const picked = interests.filter((i) => i !== "any");
      if (picked.length && hits(top, a) === 0 && treks.some((t) => hits(t, a) > 0 && fitsLen(t.days, length) && gap(t, level) <= 1))
        problems.push(`${label}: top ${top.id} fits none of the picks`);
    }

console.log(`Checked ${combos} combinations. ${problems.length} problems.`);
for (const p of problems.slice(0, 60)) console.log(" - " + p);

// Spot checks
const show = (length: Length, level: Difficulty, interests: Interest[]) => {
  const a = { length, level, interests };
  const r = rankTreks(treks, a, 5, () => 0).map((t) => `${t.id} (${score(t, a).toFixed(1)})`);
  console.log(`\n${length} / ${level} / ${interests.join(" + ")}:\n  ${r.join("\n  ")}`);
};
show("long", "double", ["lakes", "peaks"]);
show("mid", "double", ["lakes", "peaks"]);
show("long", "black", ["peaks", "quiet"]);
show("mid", "blue", ["culture"]);
show("short", "green", ["any"]);
show("short", "double", ["peaks"]);
show("long", "double", ["summit"]);
show("mid", "blue", ["classics"]);
show("short", "green", ["classics"]);
