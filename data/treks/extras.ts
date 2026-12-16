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
   * Keep it to four, so the cards fill one row on desktop.
   * Falls back to the trek's safetyNotes when missing.
   */
  safety?: { icon: IconName; title: string; text: string }[];
}

export const TREK_EXTRAS: Record<string, TrekExtras> = {
  gokyo: {
    headline: "Up the Gokyo valley to a chain of turquoise lakes below Cho Oyu",
    // Photos from Peak Pursuit's own trips (Dec 2026, location data stripped). Confirm everyone pictured is happy to appear.
    photos: [
      { src: "/images/team/raj-gokyo-lake.jpg", alt: "Raj standing on a rock above a turquoise Gokyo lake, with snowy peaks reflected in the water", caption: "Raj above one of the Gokyo lakes", position: "70% center" },
      { src: "/images/khumbu/mules-on-the-bridge.jpg", alt: "A mule train carrying red gas cylinders across a long suspension bridge high above a forested gorge", caption: "A mule train crossing a suspension bridge below Namche", position: "center 45%" },
      { src: "/images/khumbu/gokyo-lake-walk.jpg", alt: "A trekker with a green pack cover walking beside a still lake below a snowy, jagged ridge", caption: "Walking beside one of the Gokyo lakes" },
      { src: "/images/khumbu/ngozumpa-glacier.jpg", alt: "The snow-covered Ngozumpa Glacier, with meltwater ponds and peaks on either side", caption: "The Ngozumpa Glacier, the longest in Nepal" },
      { src: "/images/khumbu/dal-bhat-teahouse.jpg", alt: "A plate of dal bhat with rice, lentil soup and vegetable curry on a table in a sunny teahouse dining room", caption: "Dal bhat in a teahouse dining room", position: "center 70%" },
    ],
    safety: [
      {
        icon: "mountain",
        title: "A slow climb to the lakes",
        text: "Two nights in Namche, then shorter days up the valley to Gokyo (4,790 m). If you get a headache, nausea or breathlessness, we don't go higher, and if it gets worse, we go down.",
      },
      {
        icon: "snowflake",
        title: "Ready for the cold",
        text: "Nights at Gokyo drop well below freezing, even in the main seasons. You'll have our heavy-weight down jacket and sleeping bag.",
      },
      {
        icon: "pin",
        title: "Careful around the glacier",
        text: "The lakes sit beside the Ngozumpa Glacier. Your guide keeps you on marked paths, away from loose moraine edges and off frozen lake ice.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Gokyo is days from the nearest road. Rescue helicopters fly in the Khumbu, so make sure your travel insurance covers helicopter evacuation above 5,000 m.",
      },
    ],
  },
  "3passes": {
    headline: "Renjo La, Cho La and Kongma La, with Gokyo and Everest Base Camp on the way",
    // Photos from Peak Pursuit's own trips (Dec 2026, location data stripped). Confirm everyone pictured is happy to appear.
    photos: [
      { src: "/images/khumbu/group-with-raj-and-crew.jpg", alt: "Three trekkers with Raj and two crew members on Renjo La, with Everest on the skyline behind", caption: "The group with Raj and the crew on Renjo La, Everest behind", position: "center 62%" },
      { src: "/images/khumbu/mules-on-the-bridge.jpg", alt: "A mule train carrying red gas cylinders across a long suspension bridge high above a forested gorge", caption: "A mule train crossing a suspension bridge below Namche", position: "center 45%" },
      { src: "/images/khumbu/dal-bhat-teahouse.jpg", alt: "A plate of dal bhat with rice, lentil soup and vegetable curry on a table in a sunny teahouse dining room", caption: "Dal bhat in a teahouse dining room", position: "center 70%" },
      { src: "/images/khumbu/valley-after-snow.jpg", alt: "Three trekkers walking along a valley floor dusted with snow, toward a wall of snowy peaks", caption: "Fresh snow on the walk up the valley" },
      { src: "/images/khumbu/before-sunrise-pass-day.jpg", alt: "A line of trekkers walking through snow before sunrise, with the first light on the peaks ahead", caption: "Setting off before sunrise on a pass day" },
      { src: "/images/khumbu/raj-pointing-out-everest.jpg", alt: "Raj on Renjo La pointing to Everest across a snowy valley, with a turquoise Gokyo lake far below", caption: "Raj pointing out Everest from Renjo La, with the Gokyo lake below", position: "60% center" },
      { src: "/images/khumbu/everest-behind-the-group.jpg", alt: "Three smiling trekkers in sun hats on Renjo La, with Everest and the Ngozumpa Glacier behind", caption: "Everest and the Ngozumpa Glacier from Renjo La" },
      { src: "/images/khumbu/prayer-flags-on-the-pass.jpg", alt: "Prayer flags and white scarves tied between rocks, with snowy peaks behind under a dark blue sky", caption: "Prayer flags at the top of a pass" },
      { src: "/images/khumbu/raj-at-the-lakes.jpg", alt: "Raj raising his cap beside a turquoise lake under fresh snow", caption: "Raj at the Gokyo lakes after fresh snow", position: "center 60%" },
      { src: "/images/khumbu/gokyo-lake-walk.jpg", alt: "A trekker with a green pack cover walking beside a still lake below a snowy, jagged ridge", caption: "Walking beside one of the Gokyo lakes" },
      { src: "/images/khumbu/ngozumpa-glacier.jpg", alt: "The snow-covered Ngozumpa Glacier, with meltwater ponds and peaks on either side", caption: "The Ngozumpa Glacier, the longest in Nepal" },
      { src: "/images/khumbu/group-on-a-pass-day.jpg", alt: "Trekkers, Raj and the crew together in deep snow on top of Cho La, with jagged peaks behind", caption: "The whole team on top of Cho La" },
      { src: "/images/khumbu/kalapathar-summit-pumori.jpg", alt: "A trekker waving from the snowy summit rocks of Kalapathar, with the peak of Pumori rising behind", caption: "On top of Kalapathar, below Pumori" },
    ],
    safety: [
      {
        icon: "mountain",
        title: "Time to adjust before the passes",
        text: "Two nights in Namche and a preparation day at Lungden come before the first pass, with rest days at Gokyo and Chhukung later on.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "Each pass is one long day above 5,350 m. We leave before dawn, and if the weather turns or anyone shows signs of altitude sickness, we wait or go back down. Rest days and a reserve day give us room to do that.",
      },
      {
        icon: "crampons",
        title: "Microspikes on Cho La",
        text: "Cho La crosses a small glacier that's often icy. You'll wear the microspikes we lend you, and your guide picks the safest line across.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Much of the route is far from help. Rescue helicopters fly in the Khumbu, so make sure your travel insurance covers trekking up to 6,000 m and helicopter evacuation.",
      },
    ],
  },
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
