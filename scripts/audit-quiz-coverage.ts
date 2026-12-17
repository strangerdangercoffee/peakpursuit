// How often each trek shows up in the "Find your trek" quiz, across every combination of answers.
// Treks with 0 in the second column never appear in anyone's results.
// Run: node scripts/run-ts.cjs scripts/audit-quiz-coverage.ts
import { trekSummaries } from "@/lib/homeTreks";
import { type Interest, type Length, type QuizAnswers, rankTreks, interestFits } from "@/lib/trekQuiz";
import type { Difficulty } from "@/data/treks/types";
const treks = trekSummaries();
const LENGTHS: Length[] = ["short", "mid", "long"];
const LEVELS: Difficulty[] = ["green", "blue", "black", "double"];
const BASE: Interest[] = ["peaks", "summit", "lakes", "classics", "quiet", "culture"];
const SETS: Interest[][] = [["any"]];
for (let m = 1; m < 1 << BASE.length; m++) SETS.push(BASE.filter((_, i) => m & (1 << i)));
const top1 = new Map<string, number>(), top3 = new Map<string, number>();
let combos = 0;
for (const length of LENGTHS) for (const level of LEVELS) for (const interests of SETS) {
  combos++;
  const r = rankTreks(treks, { length, level, interests } as QuizAnswers, 3, () => 0);
  top1.set(r[0].id, (top1.get(r[0].id) ?? 0) + 1);
  for (const t of r) top3.set(t.id, (top3.get(t.id) ?? 0) + 1);
}
console.log("combos", combos, "treks", treks.length);
const rows = treks.map(t => ({ id: t.id, title: t.title, region: t.region, days: t.days, diff: t.difficulty, tags: t.tags.join(","), op: t.operator, busy: t.busy, i: BASE.filter(b => interestFits(t,b)).join(","), t1: top1.get(t.id) ?? 0, t3: top3.get(t.id) ?? 0 }));
rows.sort((a,b)=>a.t3-b.t3);
for (const r of rows) console.log([r.t1, r.t3, r.id, r.region, r.days+"d", r.diff, r.op, r.busy?"busy":"", "tags="+r.tags, "fits="+r.i, "|", r.title].join("  "));
