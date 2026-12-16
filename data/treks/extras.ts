// Extra content for trek pages that isn't part of the trek catalogue data.

import type { IconName } from "@/components/Icon";

export interface TrekPhoto {
  src: string;
  alt: string;
  caption?: string;
  /** Focus point when the grid crops the photo (CSS object-position), e.g. "center 70%". */
  position?: string;
}

export interface TrekExtras {
  /** One-line summary shown as the Overview heading. */
  headline?: string;
  /**
   * "Photos from the trail" gallery.
   * Photos from Peak Pursuit's own trips (with guests' permission). Treks without their own
   * set still use the site's general Everest-region photos.
   */
  photos?: TrekPhoto[];
  /**
   * "How we keep you safe": what we do about this trek's main risks, in our voice.
   * Falls back to the trek's safetyNotes when missing.
   */
  safety?: { icon: IconName; title: string; text: string }[];
}

export const TREK_EXTRAS: Record<string, TrekExtras> = {
  ebc: {
    headline: "Two weeks up the Khumbu, village by village, to the foot of Everest",
    safety: [
      {
        icon: "mountain",
        title: "Rest days built in",
        text: "Extra nights at Namche and Dingboche, with walks higher than where you sleep, give your body time to adjust.",
      },
      {
        icon: "warning",
        title: "We never push through altitude sickness",
        text: "Tell your guide about a headache, nausea or breathlessness. We never go higher with symptoms, and if they get worse, we go down.",
      },
      {
        icon: "snowflake",
        title: "Ready for the cold",
        text: "Nights at Gorak Shep drop near -20°C. You'll have our heavy-weight down jacket and sleeping bag, and we only leave for Kalapathar when it's safe.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Rescue helicopters fly in the Khumbu. Make sure your travel insurance covers helicopter evacuation above 5,000 m.",
      },
    ],
    // Real photos from a Peak Pursuit Everest Base Camp trek (supplied Dec 2026, location data stripped).
    // Confirm everyone pictured is happy to appear on the site.
    photos: [
      { src: "/images/ebc/ebc-base-camp-rock.jpg", alt: "Four trekkers standing on the big painted rock at Everest Base Camp, marked 5364 m, with snow peaks behind", caption: "Made it: the rock at Everest Base Camp, 5,364 m", position: "center 68%" },
      { src: "/images/ebc/lukla-start.jpg", alt: "Three trekkers and their guide by the fence above Lukla's airstrip on a sunny morning", caption: "Day 1 in Lukla, about to set off" },
      { src: "/images/ebc/bridge-in-the-rain.jpg", alt: "Trekkers in rain ponchos crossing a long suspension bridge into misty forest", caption: "Suspension bridges over the Dudh Kosi" },
      { src: "/images/ebc/route-briefing.jpg", alt: "A guide explaining the route on a trekking map to three trekkers at a teahouse table", caption: "Going over tomorrow's route in the dining room" },
      { src: "/images/ebc/yak-by-the-stupa.jpg", alt: "A yak resting on dry grass beside a white stupa, with a snow-covered ridge behind", caption: "A yak resting by a stupa" },
      { src: "/images/ebc/walking-to-kalapathar.jpg", alt: "Two trekkers walking through deep snow toward the pointed peak of Pumori", caption: "Walking up to Kalapathar, below Pumori", position: "center 62%" },
      { src: "/images/ebc/everest-summit-gold.jpg", alt: "The summit of Everest glowing gold above snowy ridges in a grey sky", caption: "Everest's summit turning gold", position: "center 64%" },
      { src: "/images/ebc/teahouse-birthday.jpg", alt: "A trekker blowing out the candle on a birthday cake in a busy teahouse dining room", caption: "A birthday on the trail" },
      { src: "/images/ebc/sunrise-above-cloud.jpg", alt: "A smiling trekker on a snowy ridge at sunrise, with peaks rising out of a sea of cloud", caption: "Sunrise above the clouds", position: "center 88%" },
      { src: "/images/ebc/dingboche-alpenglow.jpg", alt: "Stone teahouses in Dingboche, with a snow peak lit orange at sunset", caption: "Last light over Dingboche" },
      { src: "/images/ebc/high-trail.jpg", alt: "Trekkers with poles climbing a snowy, rocky trail with high peaks behind them", caption: "Snow on the high trail", position: "center 65%" },
      { src: "/images/ebc/raj-acclimatization-hike.jpg", alt: "Raj and a trekker on a snowy ridge, with snow peaks and a valley of teahouses behind", caption: "With Raj on an acclimatization hike", position: "center 30%" },
      { src: "/images/ebc/heading-down-at-dusk.jpg", alt: "Four trekkers walking down a snowy path toward a cluster of lodges, with peaks and cloud under a yellow evening sky", caption: "Heading back down at dusk", position: "center 55%" },
      { src: "/images/ebc/dudh-kosi-teahouses.jpg", alt: "Teahouses beside the Dudh Kosi river in a steep, forested valley", caption: "Teahouses along the Dudh Kosi" },
      { src: "/images/ebc/forest-below-the-peaks.jpg", alt: "Four trekkers smiling in pine forest, with a snow-capped mountain in cloud behind them", caption: "Pine forest below the snow line", position: "center 70%" },
    ],
  },
};

export const getExtras = (trekId: string): TrekExtras => TREK_EXTRAS[trekId] ?? {};
