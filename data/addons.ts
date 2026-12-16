// Optional upgrades offered on trek pages and in the booking flow.
// Shared by the browser and the server (/api/checkout), so totals always match.
//
// PRICES ARE PLACEHOLDERS (Dec 2026), modelled on a competitor's published upgrades.
// Raj to set Peak Pursuit's real prices before launch. Private trek uses the existing
// PRIVATE_GUIDE_PER_PERSON in lib/pricing.ts.

export interface AddOn {
  id: string;
  name: string;
  description: string;
  /** Whole USD per person. */
  pricePerPerson: number;
  /** Shown next to the price, e.g. "per person". */
  unit: string;
  /** Small print shown under the description. */
  note?: string;
}

export const SINGLE_ROOM: AddOn = {
  id: "single-room",
  name: "Your own room",
  description: "A room to yourself in the Kathmandu hotel and the teahouses, instead of sharing a twin room with another trekker.",
  pricePerPerson: 300,
  unit: "per person",
};

export const LODGE_UPGRADE: AddOn = {
  id: "lodge-upgrade",
  name: "Lodge upgrade",
  description: "Nicer teahouses, with a private bathroom and hot shower in your room where they exist. From Lukla to Namche they usually have charging in your room and Wi-Fi too.",
  pricePerPerson: 150,
  unit: "per person, sharing",
  note: "$250 if you also choose your own room. Not available at Lobuche and Gorak Shep.",
};
/** Lodge upgrade price when combined with a single room. */
export const LODGE_UPGRADE_SINGLE = 250;

export const HELI_IN: AddOn = {
  id: "heli-in",
  name: "Helicopter to Lukla",
  description: "Fly straight from Kathmandu to Lukla by helicopter, instead of the regular flight, which in busy seasons leaves from Manthali (Ramechhap), a long drive from Kathmandu.",
  pricePerPerson: 500,
  unit: "per person",
};

export const HELI_OUT: AddOn = {
  id: "heli-out",
  name: "Helicopter back from Lukla",
  description: "Fly straight back to Kathmandu by helicopter at the end of the trek, instead of the regular flight and drive.",
  pricePerPerson: 500,
  unit: "per person",
};

// Includes boots for now (Dec 2026); confirm with Raj what the $150 set covers.
export const CLIMBING_GEAR: AddOn = {
  id: "climbing-gear",
  name: "Climbing gear rental",
  description: "The technical kit for summit day: mountaineering boots, crampons, ice axe, harness, helmet, jumar, descender, carabiners and slings. Bring your own instead if you prefer.",
  pricePerPerson: 150,
  unit: "per person",
};

type AddOnTrek = { id: string; startPoint: string; tags?: string[] };

/** Upgrades available for a trek. */
export function addonsFor(trek: AddOnTrek): AddOn[] {
  const list: AddOn[] = [SINGLE_ROOM];
  if (trek.tags?.includes("peak")) list.push(CLIMBING_GEAR);
  if (trek.id === "ebc") list.push(LODGE_UPGRADE);
  if (/lukla/i.test(trek.startPoint)) list.push(HELI_IN, HELI_OUT);
  return list;
}

/** Cost per person of the chosen upgrades (ids not offered for this trek are ignored). */
export function addonsPerPerson(trek: AddOnTrek, chosen: string[]): { id: string; name: string; perPerson: number }[] {
  const offered = addonsFor(trek);
  const single = chosen.includes(SINGLE_ROOM.id);
  return offered
    .filter((a) => chosen.includes(a.id))
    .map((a) => ({
      id: a.id,
      name: a.name,
      perPerson: a.id === LODGE_UPGRADE.id && single ? LODGE_UPGRADE_SINGLE : a.pricePerPerson,
    }));
}
