// Packing lists for trek pages. Adapted from the Prepare page's list (Dec 2026), with the gear
// Peak Pursuit now provides at no charge taken out (see docs/brand/trip-details.md).

import { CLIMBING_GEAR } from "./addons";

export interface PackGroup {
  title: string;
  items: { id: string; text: string }[];
  /** A line shown under the group's title, e.g. how to rent the items. */
  note?: string;
}

/** Provided on every trek at no extra cost. */
export const PROVIDED_GEAR = ["Heavy-weight down jacket", "Sleeping bag", "Duffel bag (your porter carries it)", "Trekking poles", "Microspikes for icy trail"];

const STANDARD: PackGroup[] = [
  {
    title: "Clothing",
    items: [
      { id: "base", text: "Base layers, top and bottom (2 sets)" },
      { id: "mid", text: "Fleece or softshell mid-layer" },
      { id: "shell", text: "Waterproof shell jacket" },
      { id: "shellpants", text: "Waterproof shell pants" },
      { id: "pants", text: "Trekking pants (2 pairs)" },
      { id: "thermals", text: "Thermal underwear for the cold nights" },
      { id: "socks", text: "Wool trekking socks (4–5 pairs)" },
      { id: "gloves", text: "Liner gloves and warm insulated gloves" },
      { id: "hats", text: "Warm hat and a sun hat" },
      { id: "buff", text: "Buff or neck gaiter for cold, dusty days" },
    ],
  },
  {
    title: "Footwear",
    items: [
      { id: "boots", text: "Waterproof trekking boots, already broken in" },
      { id: "camp", text: "Camp shoes or sandals for the evenings" },
      { id: "gaiters", text: "Gaiters (useful in snow)" },
    ],
  },
  {
    title: "Bags and sleep",
    items: [
      { id: "daypack", text: "Daypack (25–35 L) with a rain cover" },
      { id: "liner", text: "Sleeping bag liner, for extra warmth" },
      { id: "earplugs", text: "Earplugs — teahouse walls are thin" },
    ],
  },
  {
    title: "Water and snacks",
    items: [
      { id: "bottles", text: "Two 1 L water bottles or a hydration bladder" },
      { id: "purify", text: "Water purification tablets or a filter" },
      { id: "snacks", text: "Snacks and energy bars" },
      { id: "electrolytes", text: "Electrolyte tablets" },
    ],
  },
  {
    title: "Health",
    items: [
      { id: "altmeds", text: "Altitude medication, if your doctor prescribes it" },
      { id: "pain", text: "Ibuprofen or paracetamol" },
      { id: "gut", text: "Rehydration salts and anti-diarrhea tablets" },
      { id: "blister", text: "Blister kit" },
      { id: "sun", text: "Sunscreen SPF 50+ and lip balm with SPF" },
      { id: "rx", text: "Your own prescriptions, plus spares" },
    ],
  },
  {
    title: "Gear and tech",
    items: [
      { id: "headlamp", text: "Headlamp and spare batteries" },
      { id: "glasses", text: "Category 4 glacier sunglasses" },
      { id: "power", text: "Power bank" },
      { id: "camera", text: "Camera (keep batteries warm at night)" },
      { id: "adapter", text: "Plug adapter" },
    ],
  },
  {
    title: "Documents and money",
    items: [
      { id: "passport", text: "Passport (valid for 6+ months) and a photocopy" },
      { id: "visa", text: "Nepal visa (on arrival or e-visa)" },
      { id: "insurance", text: "Travel insurance details, including helicopter evacuation" },
      { id: "balance", text: "Cash for the rest of your trip, paid in Kathmandu" },
      { id: "extras", text: "Cash for extras on the trail" },
    ],
  },
];

const TECHNICAL: PackGroup = {
  title: "Climbing gear (peak climbs)",
  note: `Rent everything here from us for $${CLIMBING_GEAR.pricePerPerson} per person, or bring your own.`,
  items: [
    { id: "crampons", text: "Crampons (12-point)" },
    { id: "axe", text: "Ice axe" },
    { id: "harness", text: "Climbing harness" },
    { id: "helmet", text: "Helmet" },
    { id: "jumar", text: "Ascender (jumar)" },
    { id: "biners", text: "Locking carabiners (4)" },
    { id: "dboots", text: "Mountaineering boots (for 6,000 m and above)" },
  ],
};

/** Treks run by a partner agency (Tibet, Bhutan): our free gear loans don't apply, so you bring these. */
const OWN_WARM_GEAR: PackGroup = {
  title: "Sleeping and warmth",
  items: [
    { id: "own-down", text: "Down jacket" },
    { id: "own-bag", text: "Sleeping bag, warm enough for the coldest night (see Not included)" },
    { id: "own-duffel", text: "Duffel bag for the pack animals or vehicle" },
    { id: "own-poles", text: "Trekking poles" },
  ],
};

type PackTrek = { tags: string[]; operator?: string };

/** The gear we lend for free. None on partner-run treks. */
export function providedGearFor(trek: { operator?: string }): string[] {
  return trek.operator === "partner" ? [] : PROVIDED_GEAR;
}

export function packingFor(trek: PackTrek): PackGroup[] {
  const groups = trek.operator === "partner" ? [STANDARD[0], OWN_WARM_GEAR, ...STANDARD.slice(1)] : STANDARD;
  return trek.tags.includes("peak") ? [...groups, TECHNICAL] : groups;
}
