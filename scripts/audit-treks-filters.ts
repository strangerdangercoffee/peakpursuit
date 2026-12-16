// Checks the /treks search and filter logic: node scripts/run-ts.cjs scripts/audit-treks-filters.ts
import { EMPTY_STATE, INTERESTS, LENGTHS, LEVELS, browseItems, matches, optionCounts, paramsFromState, sortItems, stateFromParams, type BrowseState } from "@/lib/trekBrowse";
import { REGION_LIST } from "@/data/treks";

const items = browseItems();
let problems = 0;
const fail = (msg: string) => { problems++; console.log("PROBLEM:", msg); };

if (items.filter((it) => matches(it, EMPTY_STATE)).length !== items.length) fail("empty filters should show every trek");

// Each length bucket covers every trek exactly once.
for (const it of items) if (LENGTHS.filter((l) => l.test(it.days)).length !== 1) fail(`${it.id} (${it.days} days) is in ${LENGTHS.filter((l) => l.test(it.days)).length} length buckets`);

// Option counts equal what you'd see after ticking that option.
const pick = <T,>(a: T[]) => a.filter(() => Math.random() < 0.3);
let checked = 0;
for (let n = 0; n < 400; n++) {
  const s: BrowseState = { ...EMPTY_STATE, region: pick(REGION_LIST.map((r) => r.id)), level: pick(LEVELS), length: pick(LENGTHS.map((l) => l.key)), interest: pick(INTERESTS.map((i) => i.key)) };
  const c = optionCounts(items, s);
  for (const [g, map] of Object.entries(c)) for (const [k, v] of Object.entries(map as Record<string, number>)) {
    const real = items.filter((it) => matches(it, { ...s, [g]: [k] } as BrowseState)).length;
    if (real !== v) fail(`count for ${g}=${k} says ${v}, really ${real}`);
    checked++;
  }
  // Multi-select inside a group never shows fewer treks than one option alone (OR logic).
  if (s.region.length > 1) {
    const all = items.filter((it) => matches(it, s)).length;
    const one = items.filter((it) => matches(it, { ...s, region: [s.region[0]] })).length;
    if (all < one) fail("adding a second region reduced results");
  }
  // URL round trip.
  const back = stateFromParams(new URLSearchParams(paramsFromState(s, new URLSearchParams()).slice(1)));
  if (JSON.stringify(back) !== JSON.stringify(s)) fail("URL round trip changed the filters");
}

// Search spot checks.
const q = (text: string) => items.filter((it) => matches(it, { ...EMPTY_STATE, q: text })).map((it) => it.id);
for (const [text, mustInclude] of [["gokyo", "gokyo"], ["Namche", "namche"], ["base camp", "ebc"], ["poon hill", "annapurna-poon-hill"], ["bhutan", "bhutan-druk-path"], ["kailash", "tibet-kailash-kora"]] as const) {
  if (!q(text).includes(mustInclude)) fail(`search "${text}" should find ${mustInclude}`);
}
if (q("zzzz").length) fail("nonsense search should find nothing");

// Sorts keep every trek.
for (const sort of ["region", "shortest", "longest", "price", "easiest", "hardest"] as const) if (sortItems(items, sort).length !== items.length) fail(`sort ${sort} lost treks`);

console.log(`Checked ${checked} option counts, URL round trips and search. ${problems} problems.`);
console.log("e.g. search 'gokyo':", q("gokyo").join(", "));
