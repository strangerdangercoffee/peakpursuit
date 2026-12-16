// "Essential info" for trek pages, grouped the way the big operators group it
// (Intrepid, Exodus): where you stay and what the lodge charges extra, quick tips
// (flights, cash), and your luggage, which sits with the packing list.
// Measurements are written in metric; the page converts them with <UnitText>.

import type { Trek } from "@/data/treks/types";

/** A short fact with a headline value, e.g. "Flights to Lukla" / "1–2 spare days". */
export interface TrailTopic {
  title: string;
  /** The headline fact, shown as a chip. Measurements are converted by <UnitText>. */
  value: string;
  /** One or two short sentences. */
  text: string;
}

/** Suggested cash per day on the trail, in Nepali rupees, on top of tips (checked Dec 2026). */
export const DAILY_CASH_NPR = { low: 2000, high: 3000 };

/** Your duffel bag limit, carried by your porter (one porter for every two trekkers). */
export const DUFFEL_LIMIT_KG = 10;
export const TREKKERS_PER_PORTER = 2;

const flyLukla = (t: Pick<Trek, "startPoint">) => /lukla/i.test(t.startPoint);
const npr = (n: number) => n.toLocaleString("en-US");

export interface LodgeExtra {
  name: string;
  /** Typical price, paid to the lodge in cash. */
  price: string;
  note: string;
}

export interface Lodging {
  /** What the teahouses are like, in a short paragraph. */
  text: string;
  /** Things the lodge charges for. Prices from Intrepid's 2026 Everest trip notes; higher at Gorak Shep. */
  extras: LodgeExtra[];
}

/** "Where you'll stay": teahouse rooms and the extras you pay the lodge for. Null on camping treks. */
export function lodgingFor(t: Pick<Trek, "region" | "accommodation" | "operator">): Lodging | null {
  // Partner-run treks (Tibet, Bhutan) aren't teahouse treks with our gear, so this doesn't apply.
  if (t.operator === "partner" || !/teahouse|lodge/i.test(t.accommodation)) return null;
  const everest = t.region === "everest";
  const extras: LodgeExtra[] = [
    { name: "Hot shower", price: "NPR 500–600", note: "Rarer as you climb, so pack wet wipes" },
    { name: "Charging", price: "About NPR 250 a charge", note: everest ? "Usually in the dining room" : "Bring a power bank for the higher nights" },
  ];
  if (everest) extras.push({ name: "Wi-Fi", price: "About NPR 500 a day", note: "Slow and patchy higher up" });
  return {
    text:
      "Every night on the trail is in a family-run teahouse, a simple mountain lodge. You share a twin room with one other trekker, bathrooms are usually down the hall, and you sleep in the warm sleeping bag we lend you. After a day on the trail, everyone gathers in the dining room to play cards, chat or read.",
    extras,
  };
}

/** "Quick tips": flights and money. */
export function quickTipsFor(t: Pick<Trek, "region" | "startPoint" | "operator">): TrailTopic[] {
  const tips: TrailTopic[] = [];
  if (t.operator === "partner") return tips;
  if (flyLukla(t)) {
    tips.push({
      title: "Flights to Lukla",
      value: "Leave 1–2 spare days",
      text: "Weather often delays Lukla flights, so keep a day or two free in Kathmandu before your flight home.",
    });
  }
  tips.push({
    title: "Cash and tips",
    value: `Bring NPR ${npr(DAILY_CASH_NPR.low)}–${npr(DAILY_CASH_NPR.high)} a day`,
    text:
      "That's about US$15–20 for showers, snacks and drinks. Tips for your guide and porters are on top of this, given at the end of the trek. Get all your cash in Kathmandu" +
      (t.region === "everest" ? ", as trail ATMs are unreliable." : ", as there are few ATMs on the trail."),
  });
  return tips;
}

/** Luggage, shown with the packing list. */
export const LUGGAGE: TrailTopic = {
  title: `Pack everything into one ${DUFFEL_LIMIT_KG} kg (${Math.round(DUFFEL_LIMIT_KG * 2.2046)} lb) duffel.`,
  value: `${DUFFEL_LIMIT_KG} kg`,
  text: "We lend you the bag and your porter carries it. Keep water, snacks and a warm layer in your daypack, and leave anything else at your Kathmandu hotel.",
}

/** Nepal tourist visa fees in USD (checked December 2026). */
export const NEPAL_VISA = [
  { days: 15, fee: 30 },
  { days: 30, fee: 50 },
  { days: 90, fee: 125 },
];

/** The shortest Nepal visa that covers the trek plus a couple of spare days. */
export function visaFor(tripDays: number) {
  return NEPAL_VISA.find((v) => v.days >= tripDays + 2) ?? NEPAL_VISA[NEPAL_VISA.length - 1];
}
