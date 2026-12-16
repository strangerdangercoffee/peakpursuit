import { REGION_LIST } from "@/data/treks";
import type { Region } from "@/data/treks/types";
import { TREK_EXTRAS, type TrekPhoto } from "@/data/treks/extras";

/**
 * Region pages (/regions/<id>). Built one at a time: until a region is listed here, the
 * treks page shows its "when to go and permits" notes in a small expandable box instead.
 */
export const REGION_PAGES_LIVE: string[] = ["everest", "annapurna", "langtang", "manaslu", "makalu", "kangchenjunga", "tibet", "bhutan"];

export const regionPath = (id: string) => `/regions/${id}`;
export const hasRegionPage = (id: string) => REGION_PAGES_LIVE.includes(id);
export const getRegionPage = (id: string): Region | null =>
  hasRegionPage(id) ? REGION_LIST.find((r) => r.id === id) ?? null : null;

/** Page headings that read better than "Trekking in <region name>". */
const HEADINGS: Record<string, string> = { everest: "Trekking in the Everest region", annapurna: "Trekking in the Annapurna region", langtang: "Trekking in the Langtang region", manaslu: "Trekking in the Manaslu region", makalu: "Trekking in the Makalu region", kangchenjunga: "Trekking in the Kangchenjunga region", tibet: "Trekking in Tibet", bhutan: "Trekking in Bhutan" };
export const regionHeading = (r: Region) => HEADINGS[r.id] ?? `Trekking in ${r.name}`;

/** A better hero photo than the region's catalogue image, where we have one. */
const HEROES: Record<string, { src: string; position?: string }> = {
  everest: { src: "/images/ebc/hero-everest-from-kalapathar.jpg", position: "center 18%" },
};
export const regionHero = (r: Region) => HEROES[r.id] ?? (r.hero ? { src: r.hero.src, position: r.hero.position } : null);

/** Link text for a region's page, e.g. "Everest region guide". */
const GUIDE_NAMES: Record<string, string> = { everest: "Everest region guide" };
export const regionGuideName = (id: string, name: string) => GUIDE_NAMES[id] ?? `${name} region guide`;

/** Heading for the intro section, e.g. "About the Khumbu". */
const ABOUT_HEADINGS: Record<string, string> = { everest: "About the Khumbu", annapurna: "About the Annapurnas", langtang: "About Langtang", manaslu: "About Manaslu", makalu: "About Makalu and the Barun Valley", kangchenjunga: "About Kangchenjunga", tibet: "About Tibet", bhutan: "About Bhutan" };
export const regionAboutHeading = (id: string) => ABOUT_HEADINGS[id] ?? "About the region";

/** Short "best months" line for the facts bar. The full seasons note is in "Plan your trip". */
const BEST_MONTHS: Record<string, string> = { everest: "Late Sep–Nov and Mar–May", annapurna: "Oct–Nov and Mar–May", langtang: "Oct–Nov and Mar–May", manaslu: "Late Sep–Nov and Mar–May", makalu: "Late Sep–Nov and Mar–May", kangchenjunga: "Late Sep–Nov and Mar–May", tibet: "May–Jun and Sep–early Oct", bhutan: "Mid Sep–Nov and Apr–May" };
export const regionBestMonths = (id: string) => BEST_MONTHS[id] ?? null;

/** How the region reads inside a sentence: "the Everest region", "the Annapurna region". */
const SHORT_NAMES: Record<string, string> = { everest: "Everest region" };
export const regionShortName = (id: string, name: string) => SHORT_NAMES[id] ?? `${name} region`;

/**
 * Photos for a region page, picked from our own trip photos (the trek pages' galleries), with
 * captions written for the region rather than one trek. Falls back to the region's catalogue photos.
 */
const REGION_PHOTOS: Record<string, { title: string; lead: string; photos: { src: string; caption: string }[] }> = {
  everest: {
    title: "Photos from the Khumbu",
    lead: "From our own treks in the Khumbu.",
    photos: [
      { src: "/images/ebc/lukla-start.jpg", caption: "Setting off from Lukla, where most Khumbu treks begin" },
      { src: "/images/ebc/bridge-in-the-rain.jpg", caption: "Suspension bridges over the Dudh Kosi" },
      { src: "/images/khumbu/mules-on-the-bridge.jpg", caption: "Mule trains share the bridges with trekkers" },
      { src: "/images/ebc/dudh-kosi-teahouses.jpg", caption: "Teahouses along the Dudh Kosi" },
      { src: "/images/khumbu/dal-bhat-teahouse.jpg", caption: "Dal bhat in a teahouse dining room" },
      { src: "/images/ebc/yak-by-the-stupa.jpg", caption: "A yak resting by a stupa" },
      { src: "/images/ebc/dingboche-alpenglow.jpg", caption: "Last light over Dingboche" },
      { src: "/images/team/raj-gokyo-lake.jpg", caption: "Raj above one of the Gokyo lakes" },
      { src: "/images/khumbu/ngozumpa-glacier.jpg", caption: "The Ngozumpa Glacier, the longest in Nepal" },
      { src: "/images/khumbu/before-sunrise-pass-day.jpg", caption: "Setting off before sunrise on a pass day" },
      { src: "/images/khumbu/raj-pointing-out-everest.jpg", caption: "Raj pointing out Everest from Renjo La" },
      { src: "/images/khumbu/kalapathar-summit-pumori.jpg", caption: "On top of Kalapathar, below Pumori" },
      { src: "/images/ebc/ebc-base-camp-rock.jpg", caption: "The rock at Everest Base Camp, 5,364 m" },
      { src: "/images/ebc/everest-summit-gold.jpg", caption: "Everest's summit turning gold" },
    ],
  },
};
export function regionPhotos(r: Region): { photos: TrekPhoto[]; title: string; lead: string | null } {
  const pick = REGION_PHOTOS[r.id];
  if (pick) {
    const all = Object.values(TREK_EXTRAS).flatMap((x) => x.photos ?? []);
    const photos = pick.photos
      .map(({ src, caption }): TrekPhoto | null => {
        const p = all.find((x) => x.src === src);
        return p ? { ...p, caption } : null;
      })
      .filter((p): p is TrekPhoto => !!p);
    if (photos.length) return { photos, title: pick.title, lead: pick.lead };
  }
  // No photos of our own yet: show no gallery rather than catalogue stock photos.
  return {
    photos: [],
    title: `Photos from the ${r.name}`,
    lead: null,
  };
}
