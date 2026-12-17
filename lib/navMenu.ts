// What the Treks menu in the top bar lists. Built on the server (in the site layout) so the
// full trek catalogue never ships to the browser just to draw the menu.
import { ALL_TREKS, REGION_LIST } from "@/data/treks";
import { hasRegionPage, regionPath } from "@/lib/regions";
import { CLASSICS } from "@/lib/homeTreks";

/**
 * The /contact page and its form aren't live yet. Until they are, "Plan a custom trek" opens the
 * booking page's custom option and the top bar has no Contact link. Set to true when /contact ships.
 */
export const CONTACT_PAGE_LIVE = false;

export interface MenuLink {
  href: string;
  label: string;
  /** Small grey line under the label. */
  note?: string;
}

export interface TreksMenu {
  nepal: MenuLink[];
  beyond: MenuLink[];
  ways: MenuLink[];
  total: number;
  /** Show "Contact" in the top bar. */
  contact: boolean;
}

/** "Everest (Khumbu)" reads long in a menu; the rest use the catalogue name. */
const SHORT: Record<string, string> = { everest: "Everest" };

/**
 * Well-known treks under each region's name, so someone who knows "Poon Hill" but not
 * "Annapurna" still finds it. Each id must exist in the catalogue (checked below); names are
 * shortened for the menu.
 */
const EXAMPLES: Record<string, [id: string, name: string][]> = {
  everest: [["ebc", "Base Camp"], ["gokyo", "Gokyo"], ["3passes", "Three Passes"]],
  annapurna: [["annapurna-base-camp", "Base Camp"], ["annapurna-poon-hill", "Poon Hill"], ["annapurna-circuit", "the Circuit"]],
  langtang: [["langtang-valley", "Langtang Valley"], ["langtang-gosaikunda", "Gosaikunda"]],
  manaslu: [["manaslu-circuit", "The Circuit"], ["manaslu-base-camp", "Base Camp"]],
  makalu: [["makalu-base-camp", "Base Camp"], ["makalu-sherpani-col-amphu-labtsa", "Sherpani Col"]],
  kangchenjunga: [["kangchenjunga-north-base-camp", "North Base Camp"], ["kangchenjunga-circuit", "the Circuit"]],
  tibet: [["tibet-kailash-kora", "Kailash Kora"], ["tibet-everest-north-base-camp", "Everest North"]],
  bhutan: [["bhutan-druk-path", "Druk Path"], ["bhutan-jomolhari", "Jomolhari"], ["bhutan-snowman", "Snowman"]],
};

const plural = (n: number) => `${n} trek${n === 1 ? "" : "s"}`;

function regionNote(id: string): string {
  const names = (EXAMPLES[id] ?? []).filter(([tid]) => ALL_TREKS.some((t) => t.id === tid && t.region === id)).map(([, n]) => n);
  return names.length ? names.join(", ") : plural(ALL_TREKS.filter((t) => t.region === id).length);
}

export function treksMenu(): TreksMenu {
  const regionLink = (id: string, name: string): MenuLink => ({
    href: hasRegionPage(id) ? regionPath(id) : `/treks?region=${id}`,
    label: SHORT[id] ?? name,
    note: regionNote(id),
  });
  const nepal = REGION_LIST.filter((r) => r.country === "Nepal").map((r) => regionLink(r.id, r.name));
  const beyond = REGION_LIST.filter((r) => r.country !== "Nepal").map((r) => regionLink(r.id, r.name));
  const count = (f: (t: (typeof ALL_TREKS)[number]) => boolean) => plural(ALL_TREKS.filter(f).length);
  return {
    nepal,
    beyond,
    ways: [
      { href: "/treks?classics=1", label: "The classics", note: count((t) => CLASSICS.has(t.id)) },
      { href: "/treks?interest=peak", label: "Peak climbs", note: count((t) => t.tags.includes("peak")) },
      {
        href: CONTACT_PAGE_LIVE ? "/contact?trek=custom" : "/book?trek=custom",
        label: "Plan a custom trek",
        note: "Your dates, pace and route",
      },
    ],
    total: ALL_TREKS.length,
    contact: CONTACT_PAGE_LIVE,
  };
}
