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
  "tibet-everest-north-base-camp": {
    headline: "Across the plateau from Lhasa to the north face of Everest",
    safety: [
      {
        icon: "mountain",
        title: "Three nights in Lhasa first",
        text: "You spend three nights at 3,650 m before going higher, then climb by road in steps. The jump from Old Tingri to Rongbuk, about 600 m, is the biggest.",
      },
      {
        icon: "warning",
        title: "Limited medical care",
        text: "Clinics are scarce outside Lhasa and Shigatse, and there's no helicopter rescue to rely on. The vehicle carries oxygen, and the way down is by road.",
      },
      {
        icon: "snowflake",
        title: "Cold at Rongbuk",
        text: "Nights at Rongbuk, around 5,000 m, are cold even in summer, and snow can fall in any month. Bring a warm sleeping bag and layers.",
      },
      {
        icon: "checkcircle",
        title: "Insurance that covers it",
        text: "Your travel insurance must cover trekking up to 5,500 m and emergency evacuation and treatment.",
      },
    ],
  },
  "tibet-kailash-kora": {
    headline: "Around Mount Kailash and over the Drolma La",
    safety: [
      {
        icon: "mountain",
        title: "A slow build-up",
        text: "Three nights in Lhasa, small steps on the drive west and a rest day at Lake Manasarovar come before the kora. Every night from Saga on is above 4,600 m.",
      },
      {
        icon: "warning",
        title: "Committed once you start",
        text: "Turning back is easy on the first kora day and much harder after that. If you feel unwell at Dirapuk, tell your guide before the Drolma La day.",
      },
      {
        icon: "warning",
        title: "Far from hospitals",
        text: "Care around Darchen is very basic, and a proper hospital is a long drive away. The vehicles carry oxygen.",
      },
      {
        icon: "checkcircle",
        title: "Insurance that covers it",
        text: "Your travel insurance must cover trekking up to 5,700 m and emergency evacuation and treatment.",
      },
    ],
  },
  "tibet-ganden-samye": {
    headline: "Over two 5,000 m passes from Ganden to Samye",
    safety: [
      {
        icon: "mountain",
        title: "The first night at Ganden",
        text: "Ganden is 700 to 800 m above Lhasa, the biggest step of the trip, so the next days are easy. Anyone whose symptoms get worse goes down with the guide.",
      },
      {
        icon: "snowflake",
        title: "Weather on the passes",
        text: "Rain, hail or snow can arrive within an hour on the Shug La and Chitu La. Your guide may wait or turn back.",
      },
      {
        icon: "warning",
        title: "No clinics on the route",
        text: "Someone who's ill goes out on horseback or on foot to the nearest road, then by car to Lhasa or Tsetang.",
      },
      {
        icon: "checkcircle",
        title: "Insurance that covers it",
        text: "Your travel insurance must cover trekking up to 5,500 m and emergency evacuation and treatment.",
      },
    ],
  },
  "tibet-tingri-everest-trek": {
    headline: "On foot from Old Tingri over the Lamna La to Rongbuk",
    safety: [
      {
        icon: "mountain",
        title: "Building up first",
        text: "Three nights in Lhasa and nights at 3,840 m, 4,200 m and 4,390 m come before you start walking. Camps are at 4,500 to 4,800 m.",
      },
      {
        icon: "snowflake",
        title: "The Lamna La",
        text: "Snow or freezing rain is possible in any month, and the pass day is long and exposed. Streams run higher in the summer rains.",
      },
      {
        icon: "warning",
        title: "No clinics on the route",
        text: "Someone who's ill goes out on foot or by pack animal to the road, then many hours by car. There's no helicopter rescue to rely on.",
      },
      {
        icon: "checkcircle",
        title: "Insurance that covers it",
        text: "Your travel insurance must cover trekking up to 5,500 m and emergency evacuation and treatment.",
      },
    ],
  },
  "bhutan-druk-path": {
    headline: "Along the ridges from Paro to Thimphu",
    safety: [
      {
        icon: "mountain",
        title: "Settling in first",
        text: "Tiger's Nest and a night in Haa come before the trek. The highest camp is Simkotra Tsho, at about 4,100 m.",
      },
      {
        icon: "snowflake",
        title: "Cold nights by the lakes",
        text: "Nights at the lake camps are below freezing even in spring and autumn, and the weather on the ridges changes fast.",
      },
      {
        icon: "plane",
        title: "Spare day for Paro flights",
        text: "Paro flights depend on visibility and are often delayed by cloud or wind, so there's a spare day at the end.",
      },
      {
        icon: "warning",
        title: "Help is hours away",
        text: "There are no clinics on the route. Getting someone out means walking or riding down, or a helicopter in good weather, so insurance with evacuation cover is required.",
      },
    ],
  },
  "bhutan-jomolhari": {
    headline: "Up the Paro valley to Jangothang, then over two passes to Thimphu",
    safety: [
      {
        icon: "mountain",
        title: "Five nights above 4,000 m",
        text: "Short stages, a night at Thongo Zampa and a rest day at Jangothang come before the passes at about 4,700 to 4,900 m.",
      },
      {
        icon: "snowflake",
        title: "Snow on the passes",
        text: "Snow can fall on the passes early and late in the season. The rest day at Lingshi is a buffer, and the guide may wait or turn back.",
      },
      {
        icon: "warning",
        title: "Yaks and ponies on the trail",
        text: "Pack animals share the trail. Step to the uphill side when they pass.",
      },
      {
        icon: "checkcircle",
        title: "Insurance that covers it",
        text: "Your travel insurance must cover trekking up to 5,000 m and emergency evacuation and treatment.",
      },
    ],
  },
  "bhutan-laya-gasa": {
    headline: "Over four passes from Jomolhari to Laya and down to Gasa",
    safety: [
      {
        icon: "mountain",
        title: "Nine nights above 4,000 m",
        text: "Short early stages and a rest day at Jangothang help, but you cross four passes between about 4,440 m and 5,000 m.",
      },
      {
        icon: "snowflake",
        title: "Snow and storms",
        text: "Heavy snow can block the passes. There's a reserve day at Robluthang before the Shinche La, and the guide may wait or turn back.",
      },
      {
        icon: "warning",
        title: "Yaks and ponies on the trail",
        text: "Pack animals share the trail. Step to the uphill side when they pass.",
      },
      {
        icon: "checkcircle",
        title: "Insurance that covers it",
        text: "Your travel insurance must cover trekking up to 5,500 m and emergency evacuation and treatment.",
      },
    ],
  },
  "bhutan-dagala-thousand-lakes": {
    headline: "Lakes and ridges in the Dagala range above Thimphu",
    safety: [
      {
        icon: "mountain",
        title: "Splitting the big climb",
        text: "Most groups go from Gur to Labatama in one day, about 1,000 m up. We split it and add a rest day at Labatama, at about 4,280 m.",
      },
      {
        icon: "warning",
        title: "Faint trails and cloud",
        text: "Parts of the route follow faint trails over exposed ridges, where cloud can roll in fast. Your guide may shorten or change a day.",
      },
      {
        icon: "snowflake",
        title: "Cold camps",
        text: "Every camp from Gibze Kebze on is above 3,600 m, and nights are cold. Bring a sleeping bag good to about -10°C.",
      },
      {
        icon: "checkcircle",
        title: "Insurance that covers it",
        text: "Your travel insurance must cover trekking up to 5,000 m and emergency evacuation and treatment.",
      },
    ],
  },
  "bhutan-bumthang-owl": {
    headline: "A short forest trek between Bumthang's temples",
    safety: [
      {
        icon: "mountain",
        title: "Gentle on altitude",
        text: "The trek stays below 3,900 m, but the camps are higher than any hotel on the trip, so walk slowly on the first day up from Jakar.",
      },
      {
        icon: "warning",
        title: "Mud and leeches in summer",
        text: "Rain, mud and leeches are likely in summer, and snow can come in winter. The guide may change the stages.",
      },
      {
        icon: "pin",
        title: "Help close by",
        text: "The trek stays near the Bumthang valley, so you can reach a road within hours.",
      },
      {
        icon: "plane",
        title: "Long drives and Paro flights",
        text: "Bhutan's roads are narrow, and landslides can close them in the monsoon. Leave a spare day before your flight home.",
      },
    ],
  },
  "bhutan-snowman": {
    headline: "Across the Laya and Lunana highlands, two weeks from the nearest road",
    safety: [
      {
        icon: "mountain",
        title: "Altitude ends most attempts",
        text: "You sleep above 4,900 m at Narithang and Tshochena and at about 5,050 m at Jichu Dramo. Rest days at Jangothang, Rodophu and Thanza and a reserve at Danji help, but altitude illness can affect anyone.",
      },
      {
        icon: "warning",
        title: "Many people don't finish",
        text: "Altitude, cold, snow and injury end a large share of attempts. Your guide decides when to turn back, and from Lunana the way out can take days.",
      },
      {
        icon: "snowflake",
        title: "Snow on the high passes",
        text: "Snow can close the passes even in the best weeks, which is why the season is so short: mid-September to October.",
      },
      {
        icon: "plane",
        title: "Evacuation is expensive",
        text: "Helicopter evacuation from Lunana has been quoted at US$10,000 to 20,000 or more, so your insurance must cover it.",
      },
    ],
  },
  "kangchenjunga-north-base-camp": {
    headline: "Up the Ghunsa valley to Pangpema, below Kangchenjunga's north face",
    safety: [
      {
        icon: "mountain",
        title: "Acclimatization days first",
        text: "Ghunsa to Kambachen (about 600 m) and Kambachen to Lhonak (about 740 m) are bigger steps than we'd like, so each comes after a rest day with a climb-high hike.",
      },
      {
        icon: "snowflake",
        title: "Cold nights",
        text: "Nights at Lhonak drop well below freezing. You'll have our heavy-weight down jacket and sleeping bag, and we turn back from Pangpema if the weather closes in.",
      },
      {
        icon: "warning",
        title: "Long road days",
        text: "The drives to and from Sekathum are long, on unpaved tracks that landslides can block. Keep a spare day or two in Kathmandu before your flight home.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above Sekathum and no phone signal beyond Ghunsa. Serious illness or injury means a helicopter, which needs clear weather. Make sure your travel insurance covers trekking up to 5,500 m and helicopter evacuation.",
      },
    ],
  },
  "kangchenjunga-south-base-camp": {
    headline: "Through the Yalung forests to Oktang, below Kangchenjunga's south side",
    safety: [
      {
        icon: "mountain",
        title: "Splitting the big climb",
        text: "Most groups go from Torontan to Tseram in one day, a climb of over 800 m. We camp halfway and take a full rest day at Tseram before Oktang.",
      },
      {
        icon: "warning",
        title: "Landslide-prone slopes",
        text: "Between Yamphudin and Torontan the trail crosses steep slopes that slide after rain. Your guide may wait, detour or turn back, and the roadhead can move as the road changes.",
      },
      {
        icon: "snowflake",
        title: "Cold nights in tents",
        text: "You camp on at least three nights, and nights at Tseram are well below freezing. You'll have our heavy-weight down jacket and sleeping bag.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Tseram is about four days' walk from the road, with little or no phone signal. Serious illness or injury means a helicopter, which needs clear weather. Make sure your travel insurance covers trekking up to 5,000 m and helicopter evacuation.",
      },
    ],
  },
  "kangchenjunga-circuit": {
    headline: "Both sides of Kangchenjunga, linked by a chain of high passes",
    safety: [
      {
        icon: "mountain",
        title: "Acclimatization days first",
        text: "Ghunsa to Kambachen (about 600 m) and Kambachen to Lhonak (about 740 m) are bigger steps than we'd like, so each comes after a rest day with a climb-high hike.",
      },
      {
        icon: "warning",
        title: "The pass day",
        text: "Sinion La, Mirgin La and Sinelapche La are all above 4,400 m, and the day takes 8 to 9 hours. If snow closes them, we walk back down the Ghunsa valley and miss the south side.",
      },
      {
        icon: "snowflake",
        title: "Cold nights",
        text: "Nights at Lhonak, Selele and Tseram drop well below freezing. You'll have our heavy-weight down jacket and sleeping bag.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Selele and Tseram are days from any road, and there's no phone signal beyond Ghunsa. Serious illness or injury means a helicopter, which needs clear weather. Make sure your travel insurance covers trekking up to 5,500 m and helicopter evacuation.",
      },
    ],
  },
  "makalu-base-camp": {
    headline: "Up the Barun Valley to the foot of Makalu",
    safety: [
      {
        icon: "mountain",
        title: "Rest days on the way up",
        text: "Acclimatization days at Khongma Danda, Yangri Kharka and Langmale Kharka follow the biggest climbs, and you get a full day at base camp.",
      },
      {
        icon: "snowflake",
        title: "Snow on the ridge passes",
        text: "The passes between Khongma Danda and Dobate can hold snow, especially in spring. There's a reserve day at Dobate, and your guide decides when to cross.",
      },
      {
        icon: "warning",
        title: "Walking past the broken bridge",
        text: "The road bridge over the Arun between Num and Seduwa collapsed in February 2026. This schedule walks that stretch, so it doesn't depend on the road.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above Seduwa and little phone signal beyond Tashigaon, so serious illness or injury means a helicopter, which needs clear weather. Make sure your travel insurance covers trekking up to 5,000 m and helicopter evacuation.",
      },
    ],
  },
  "makalu-base-camp-express": {
    headline: "The Barun Valley route to Makalu Base Camp, four days shorter",
    safety: [
      {
        icon: "mountain",
        title: "Fewer rest days",
        text: "This schedule drops two rest days, so it's for trekkers who've been above 4,500 m before. If you're not adapting, we go down, not on.",
      },
      {
        icon: "snowflake",
        title: "Snow on the ridge passes",
        text: "The passes between Khongma Danda and Dobate can hold snow, especially in spring. The reserve day at Dobate is the only spare day, so leave a couple of days before your flight home.",
      },
      {
        icon: "warning",
        title: "Checking the road to Seduwa",
        text: "The road bridge over the Arun between Num and Seduwa collapsed in February 2026. We check it before you go, and if it's still down, we walk from Num and add a day.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above Seduwa and little phone signal beyond Tashigaon, so serious illness or injury means a helicopter, which needs clear weather. Make sure your travel insurance covers trekking up to 5,000 m and helicopter evacuation.",
      },
    ],
  },
  "makalu-sherpani-col-amphu-labtsa": {
    headline: "From the Barun Valley over three high cols to the Khumbu",
    safety: [
      {
        icon: "crampons",
        title: "Fixed ropes and abseils",
        text: "The cols mean crevassed glaciers, steep snow and ice, and abseils on the way down. The team fixes the ropes, but you need to climb and descend them on your own.",
      },
      {
        icon: "mountain",
        title: "Nine nights above 5,000 m",
        text: "You sleep as high as 6,100 m, after rest days at Langmale Kharka, base camp and Swiss Base Camp. You need to know how you react to altitude before you come.",
      },
      {
        icon: "warning",
        title: "We decide at Sherpani Col Base Camp",
        text: "Once you're over the West Col, the quickest way out is forward, so your guide decides there whether to commit. Reserve days are built in for wind and snow.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Helicopters often can't reach the cols or high camps, and there's no road for days in either direction. Your insurance must cover mountaineering to 6,500 m and helicopter rescue.",
      },
    ],
  },
  "manaslu-circuit": {
    headline: "Around Manaslu and over Larkya La",
    safety: [
      {
        icon: "mountain",
        title: "Two acclimatization days",
        text: "Rest days at Samagaun and Samdo come before the pass. The climb to Dharamsala is about 600 m, so we take it slowly and rest early.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "You leave Dharamsala around 4 a.m. for an 8 to 10 hour day in cold and wind. Fresh snow or poor visibility can close the pass, and there's a spare day for that. If it stays shut, we walk back down the valley.",
      },
      {
        icon: "warning",
        title: "Checking the trail first",
        text: "Floods in September and October 2026 damaged bridges and parts of the lower trail. We check the route with local officials before every departure and change the start or dates if we need to.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above Machha Khola and little phone signal, so serious illness or injury means a helicopter. Make sure your travel insurance covers trekking up to 5,200 m and helicopter evacuation.",
      },
    ],
  },
  "manaslu-tsum-valley": {
    headline: "Up the Tsum Valley to Mu Gompa",
    safety: [
      {
        icon: "warning",
        title: "Checking the trail first",
        text: "A flood in October 2026 swept away a bridge between Lokpa and Chumling, and the Tsum Valley was still closed in late October. We'll only take you once it has reopened and our team has checked it.",
      },
      {
        icon: "mountain",
        title: "Climbing slowly",
        text: "The climb from Chumling to Chhokangparo is about 640 m, so we take it slowly, and there's a full rest day at Mu Gompa (3,700 m).",
      },
      {
        icon: "poles",
        title: "Narrow paths",
        text: "Cliffside paths and suspension bridges get slippery after rain. Keep to the inside of the trail when mules pass, and use the trekking poles we lend you.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above Machha Khola and little phone signal, so serious illness or injury means a helicopter. Make sure your travel insurance covers trekking up to 4,000 m and helicopter evacuation.",
      },
    ],
  },
  "manaslu-base-camp": {
    headline: "Three nights in Samagaun beneath Manaslu",
    safety: [
      {
        icon: "mountain",
        title: "Sleeping low",
        text: "You never sleep higher than Samagaun (3,530 m). The day hikes to Pungyen Gompa and base camp climb high and come back down to sleep.",
      },
      {
        icon: "warning",
        title: "A turnaround time on the base camp day",
        text: "The trail to base camp climbs about 1,270 m on steep, loose moraine with no facilities. We start early, carry food and water and agree a time to turn back.",
      },
      {
        icon: "warning",
        title: "Checking the trail first",
        text: "Floods in September and October 2026 damaged bridges and parts of the lower trail. We check the route with local officials before every departure and change the start or dates if we need to.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above Machha Khola and little phone signal, so serious illness or injury means a helicopter. Make sure your travel insurance covers trekking up to 5,000 m and helicopter evacuation.",
      },
    ],
  },
  "manaslu-circuit-tsum-valley": {
    headline: "The Tsum Valley first, then around Manaslu and over Larkya La",
    safety: [
      {
        icon: "mountain",
        title: "Three acclimatization days",
        text: "Rest days at Mu Gompa, Samagaun and Samdo come before the pass, with a spare day for weather at Bimthang.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "You leave Dharamsala around 4 a.m. for an 8 to 10 hour day in cold and wind. Fresh snow or poor visibility can close the pass, and there's a spare day for that. If it stays shut, we walk back down the valley.",
      },
      {
        icon: "warning",
        title: "Checking the trail first",
        text: "A flood in October 2026 swept away a bridge between Lokpa and Chumling, and the Tsum Valley was still closed in late October. We'll only take you once it has reopened and our team has checked it.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above Machha Khola and little phone signal, so serious illness or injury means a helicopter. Make sure your travel insurance covers trekking up to 5,200 m and helicopter evacuation.",
      },
    ],
  },
  "langtang-valley": {
    headline: "Up the Langtang Khola to Kyanjin Gompa, below Langtang Lirung",
    safety: [
      {
        icon: "mountain",
        title: "Climbing slowly",
        text: "Nights at Ghoda Tabela (3,000 m), Langtang Village (3,430 m) and Kyanjin Gompa (3,870 m) keep each step to about 500 m, and both summit days bring you back to sleep at Kyanjin Gompa.",
      },
      {
        icon: "headlamp",
        title: "An early start on Tserko Ri",
        text: "The Tserko Ri trail is steep, rocky and exposed. We leave before dawn, and your guide turns back if there's ice or poor visibility.",
      },
      {
        icon: "warning",
        title: "Checking the road before you go",
        text: "The August 2026 flood damaged the road and bridges around Syabrubesi. We confirm access 48 hours before departure and start from Dhunche or Thulo Syabru if we need to.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above the trailhead, so serious illness or injury means a helicopter. Make sure your travel insurance covers trekking up to 5,000 m and helicopter evacuation.",
      },
    ],
  },
  "langtang-gosaikunda-helambu": {
    headline: "From Kyanjin Gompa to the Gosaikunda lakes and down through Helambu",
    safety: [
      {
        icon: "mountain",
        title: "Small steps to Gosaikunda",
        text: "After Kyanjin you drop to Dhunche and climb back up in short stages, with a rest day at the lakes before the pass.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "Laurebina La is a long day with steep, exposed sections, and snow outside autumn. We start early, and your guide may wait or turn back in bad weather.",
      },
      {
        icon: "warning",
        title: "Checking the road before you go",
        text: "The August 2026 flood damaged the road and bridges around Syabrubesi. We confirm access 48 hours before departure and start from Dhunche or Thulo Syabru if we need to.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above the trailhead, so serious illness or injury means a helicopter. Make sure your travel insurance covers trekking up to 5,000 m and helicopter evacuation.",
      },
    ],
  },
  "langtang-gosaikunda": {
    headline: "Five short climbs from Dhunche to the sacred lakes",
    safety: [
      {
        icon: "mountain",
        title: "Five short climbs",
        text: "Most groups reach the lakes from Dhunche in two days. We take five, with nothing bigger than the 750 m from Deurali to Sing Gompa, and spend a full day at the lakes.",
      },
      {
        icon: "snowflake",
        title: "Ready for the cold",
        text: "Above 3,900 m it's cold and windy, and the lodges aren't heated. You'll have our heavy-weight down jacket and sleeping bag.",
      },
      {
        icon: "poles",
        title: "Narrow paths",
        text: "The trail to the lakes is narrow in places, with drops beside it. Walk at your guide's pace and use the trekking poles we lend you.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above the trailhead, so serious illness or injury means a helicopter. Make sure your travel insurance covers trekking up to 5,000 m and helicopter evacuation.",
      },
    ],
  },
  "langtang-tamang-heritage": {
    headline: "Tamang villages, homestays and hot springs near the Tibetan border",
    safety: [
      {
        icon: "mountain",
        title: "Gentle on altitude",
        text: "Nights stay between 1,500 m and 2,600 m, and the Nagthali ridge reaches about 3,300 m, so altitude sickness is unlikely.",
      },
      {
        icon: "warning",
        title: "Checking the villages first",
        text: "The August 2026 flood hit Thuman and Briddim hard. We check trails, bridges and homestays with local contacts before we confirm, and may change the route.",
      },
      {
        icon: "poles",
        title: "Steep and muddy in places",
        text: "Trails climb and drop steeply between valleys. We lend you trekking poles, and you cross river bridges only when your guide says they're safe.",
      },
      {
        icon: "pin",
        title: "Help close by",
        text: "Dirt roads reach parts of the route, so the quickest way out is usually a jeep from the nearest road, with a helicopter as the fallback.",
      },
    ],
  },
  "langtang-ganja-la": {
    headline: "Over Ganja La from the Langtang Valley to Helambu",
    safety: [
      {
        icon: "mountain",
        title: "Acclimatizing first",
        text: "Two climbs from Kyanjin Gompa and a spare day at Ngegang camp (4,200 m) come before the pass.",
      },
      {
        icon: "crampons",
        title: "Crampons on the pass",
        text: "Ganja La is usually snowy or icy near the top, and there may be a short fixed rope. Your guide decides on the day whether to cross, wait or turn back.",
      },
      {
        icon: "warning",
        title: "Far from help",
        text: "There are no villages between Kyanjin Gompa and Tarkeghyang, and usually no phone signal at camp, so we carry a satellite communicator.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "There's no road above the trailhead, so serious illness or injury means a helicopter. Make sure your travel insurance covers trekking up to 5,500 m and helicopter evacuation.",
      },
    ],
  },
  "annapurna-poon-hill": {
    headline: "A four-day loop through Gurung villages to the Poon Hill sunrise",
    safety: [
      {
        icon: "mountain",
        title: "Gentle on altitude",
        text: "You never sleep higher than Ghorepani (2,860 m), so serious altitude sickness is unusual. Tell your guide about any headache.",
      },
      {
        icon: "headlamp",
        title: "A careful climb before dawn",
        text: "The path up Poon Hill is short, steep and cold in the dark. Bring a headlamp and warm layers, and use the handrails on the steps.",
      },
      {
        icon: "poles",
        title: "Steady on the steps",
        text: "The stone stairs above Ulleri and down to Ghandruk get slippery in rain and frost. We lend you trekking poles to save your knees.",
      },
      {
        icon: "pin",
        title: "Help close by",
        text: "The road is never far: Ghandruk and Nayapul are a jeep ride from Pokhara, and helicopters can reach Ghorepani if needed.",
      },
    ],
  },
  "annapurna-mardi-himal": {
    headline: "Up a forested ridge to the foot of Machhapuchhre",
    safety: [
      {
        icon: "mountain",
        title: "Slow on the ridge",
        text: "Separate nights at Low Camp (3,000 m) and Badal Danda (3,250 m) before High Camp mean you never gain more than about 500 m between nights.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "The upper ridge is narrow and can be icy. In poor visibility or strong wind, we skip the viewpoint climb.",
      },
      {
        icon: "snowflake",
        title: "Ready for the cold",
        text: "Lodges at Badal Danda and High Camp are basic and cold at night. You'll have our heavy-weight down jacket and sleeping bag.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Helicopters can reach the trail in clear weather, so make sure your travel insurance covers trekking up to 4,500 m and helicopter evacuation.",
      },
    ],
  },
  "annapurna-khopra-ridge": {
    headline: "A quiet ridge above Ghandruk, with Dhaulagiri across the valley",
    safety: [
      {
        icon: "mountain",
        title: "Taking the Dobato climb slowly",
        text: "The day from Tadapani to Dobato is the biggest climb of the trek, about 740 m. Walk slowly, drink plenty and tell your guide how you feel.",
      },
      {
        icon: "warning",
        title: "Khayer Lake only in good conditions",
        text: "The lake day climbs about 900 m and back. We only go if the weather and the group are good, and you can stay at the lodge instead.",
      },
      {
        icon: "snowflake",
        title: "Ready for the cold",
        text: "The ridge lodges have no heating and little power. You'll have our heavy-weight down jacket and sleeping bag.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Helicopters can reach the trail in clear weather, so make sure your travel insurance covers trekking up to 5,000 m and helicopter evacuation.",
      },
    ],
  },
  "annapurna-base-camp": {
    headline: "Through the Modi Khola gorge into the Annapurna Sanctuary",
    safety: [
      {
        icon: "mountain",
        title: "A rest day at Deurali",
        text: "Nights at 2,900 m, 3,230 m and 3,700 m and an extra day at Deurali mean the last climb to base camp is a short morning walk.",
      },
      {
        icon: "warning",
        title: "Watching for avalanches",
        text: "After snowfall, slopes above the trail between Himalaya and Machhapuchhre Base Camp can slide. Your guide checks recent snow and may wait at Deurali.",
      },
      {
        icon: "poles",
        title: "Thousands of steps",
        text: "The climb to Chomrong and the descent to Bamboo are steep stone stairs. We lend you trekking poles to save your knees.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Helicopters can reach the trail in clear weather, so make sure your travel insurance covers trekking up to 4,500 m and helicopter evacuation.",
      },
    ],
  },
  "annapurna-circuit": {
    headline: "Through Manang and over Thorong La to Muktinath",
    safety: [
      {
        icon: "mountain",
        title: "Two nights in Manang",
        text: "Two nights in Manang and a spare night at Yak Kharka mean that above 3,000 m you never sleep more than about 500 m higher than the night before.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "Thorong La is cold, windy and exposed. We leave before dawn, and if snow or wind closes in, we wait, using the reserve day.",
      },
      {
        icon: "crampons",
        title: "Microspikes for the pass",
        text: "Snow and ice are common on Thorong La. You'll wear the microspikes we lend you.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Helicopters can reach the trail in clear weather, so make sure your travel insurance covers trekking up to 5,500 m and helicopter evacuation.",
      },
    ],
  },
  "annapurna-tilicho-lake": {
    headline: "The full Circuit, with a detour to Tilicho Lake",
    safety: [
      {
        icon: "mountain",
        title: "Climbing slowly to the lake",
        text: "Two nights in Manang and two at Tilicho Base Camp come before the lake, with a spare night at Yak Kharka before the pass.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "The trail to base camp crosses loose, steep slopes, and the lake day climbs about 770 m. We start early, and your guide turns back if conditions are poor.",
      },
      {
        icon: "crampons",
        title: "Microspikes for the pass",
        text: "Snow and ice are common on Thorong La. You'll wear the microspikes we lend you.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Helicopters can reach the trail in clear weather, so make sure your travel insurance covers trekking up to 5,500 m and helicopter evacuation.",
      },
    ],
  },
  kalapathar: {
    headline: "Everest Base Camp, then sunrise over Everest from Kalapathar",
    safety: [
      {
        icon: "mountain",
        title: "Two rest days at Dingboche",
        text: "Three nights at Dingboche, with walks higher than where you sleep, give your body time to adjust before Lobuche and Gorak Shep.",
      },
      {
        icon: "warning",
        title: "We never push through altitude sickness",
        text: "Tell your guide about a headache, nausea or breathlessness. We never go higher with symptoms, and if they get worse, we go down.",
      },
      {
        icon: "headlamp",
        title: "A slow climb in the dark",
        text: "You climb Kalapathar before dawn in deep cold. You'll have our heavy-weight down jacket, and your guide sets a slow, steady pace.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Rescue helicopters fly in the Khumbu, so make sure your travel insurance covers trekking up to 6,000 m and helicopter evacuation.",
      },
    ],
  },
  lobuche: {
    headline: "Everest Base Camp and Kalapathar, then the summit of Lobuche East",
    safety: [
      {
        icon: "mountain",
        title: "Base camp and Kalapathar first",
        text: "You go to Everest Base Camp and up Kalapathar before the climb, so you're well adjusted by the time you reach high camp.",
      },
      {
        icon: "climber",
        title: "Skills day before the summit",
        text: "On day 10 your guide practices crampons, the jumar and descending on fixed rope with you, and checks every piece of gear.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "Summit day starts in the small hours. If the weather turns or anyone is struggling with the altitude, we turn back, and a reserve day gives us a second chance.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Rescue helicopters fly in the Khumbu, so make sure your travel insurance covers climbing up to 6,200 m and helicopter evacuation.",
      },
    ],
  },
  island: {
    headline: "Up the Imja valley to the summit ridge of Island Peak",
    safety: [
      {
        icon: "mountain",
        title: "Chhukung Ri first",
        text: "Rest days in Namche and Dingboche and a climb of Chhukung Ri (about 5,550 m) come before you move up to base camp.",
      },
      {
        icon: "climber",
        title: "Skills day at base camp",
        text: "On day 11 your guide practices crampons, the jumar and abseiling on fixed rope with you, and checks every piece of gear.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "Summit day is long, steep and cold. If the weather turns or anyone is struggling with the altitude, we turn back, and a reserve day gives us a second chance.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Rescue helicopters fly in the Khumbu, so make sure your travel insurance covers climbing up to 6,200 m and helicopter evacuation.",
      },
    ],
  },
  mera: {
    headline: "Through the Hinku valley to the summit of Nepal's highest trekking peak",
    safety: [
      {
        icon: "mountain",
        title: "A slow climb up the Hinku valley",
        text: "Rest days at Kothe, Thangnak and Khare mean you climb slowly, over nine days, to the foot of the mountain.",
      },
      {
        icon: "climber",
        title: "Training at Khare",
        text: "On day 10 your guide teaches you crampons, ice axe, harness and the fixed line, and checks every piece of gear.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "Summit day is very long and very cold. If the weather turns or anyone is struggling with the altitude, we turn back, and a reserve day gives us a second chance.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Rescue helicopters fly in the Khumbu, so make sure your travel insurance covers climbing up to 6,500 m and helicopter evacuation.",
      },
    ],
  },
  namche: {
    headline: "A short walk into the Khumbu, with a full day in Namche Bazaar",
    safety: [
      {
        icon: "mountain",
        title: "An easy first night",
        text: "You sleep low at Phakding (2,652 m) before the climb to Namche, then take a rest day there with short walks.",
      },
      {
        icon: "warning",
        title: "We never push through altitude sickness",
        text: "Tell your guide about a headache, nausea or breathlessness. We never go higher with symptoms, and if they get worse, we go down.",
      },
      {
        icon: "plane",
        title: "Spare days for Lukla flights",
        text: "Cloud and wind often delay Lukla flights, so keep a spare day in Kathmandu after the trek.",
      },
      {
        icon: "team",
        title: "Safe on the bridges",
        text: "Yak and mule trains share the trails and suspension bridges. Your guide shows you where to wait: always on the uphill side.",
      },
    ],
  },
  amadablam: {
    headline: "Past Tengboche to the climbers' base camp below Ama Dablam",
    safety: [
      {
        icon: "mountain",
        title: "Climb high, sleep low",
        text: "You walk up to base camp (about 4,600 m) as a day trip and sleep at Pangboche (3,930 m), which makes it easier to adjust.",
      },
      {
        icon: "warning",
        title: "We never push through altitude sickness",
        text: "Tell your guide about a headache, nausea or breathlessness. We never go higher with symptoms, and if they get worse, we go down.",
      },
      {
        icon: "headlamp",
        title: "Early start on base camp day",
        text: "Afternoon cloud often rolls in on the upper trail, so we start early and turn back if the weather closes in.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Rescue helicopters fly in the Khumbu, so make sure your travel insurance covers trekking up to 5,000 m and helicopter evacuation.",
      },
    ],
  },
  renjola: {
    headline: "Over Renjo La from the Thame valley to the Gokyo lakes",
    safety: [
      {
        icon: "mountain",
        title: "Time to adjust before the pass",
        text: "Rest days in Namche and Thame and a preparation day at Lungden come before Renjo La.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "The pass is one long day above 5,300 m. We leave before dawn, and if the weather turns or anyone shows signs of altitude sickness, we wait or go back down.",
      },
      {
        icon: "crampons",
        title: "Microspikes when it's icy",
        text: "Snow and ice can make the pass slippery. You'll wear the microspikes we lend you.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Rescue helicopters fly in the Khumbu, so make sure your travel insurance covers trekking up to 5,500 m and helicopter evacuation.",
      },
    ],
  },
  chola: {
    headline: "Everest Base Camp and the Gokyo lakes, joined by the Cho La",
    safety: [
      {
        icon: "mountain",
        title: "Base camp first",
        text: "You go to Everest Base Camp first, with rest days in Namche and Dingboche, so you cross Cho La when you're best adjusted to the altitude.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "The pass is one long day above 5,400 m. We leave before dawn, and if the weather turns or anyone shows signs of altitude sickness, we wait or go back down.",
      },
      {
        icon: "crampons",
        title: "Microspikes on Cho La",
        text: "Cho La crosses a small glacier that's often icy. You'll wear the microspikes we lend you, and your guide picks the safest line across.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Rescue helicopters fly in the Khumbu, so make sure your travel insurance covers trekking up to 5,500 m and helicopter evacuation.",
      },
    ],
  },
  chhukung: {
    headline: "Up the Imja valley to a summit view of Lhotse, Makalu and Island Peak",
    safety: [
      {
        icon: "mountain",
        title: "Two rest days on the way up",
        text: "Rest days in Namche and Dingboche come before Chhukung, and you spend a night there before the summit.",
      },
      {
        icon: "warning",
        title: "We turn back if we need to",
        text: "The climb to about 5,550 m is steep and loose near the top. If it's windy or cloudy, or anyone is struggling with the altitude, we turn back.",
      },
      {
        icon: "snowflake",
        title: "Ready for the cold",
        text: "Nights at Chhukung (4,730 m) are very cold, especially in late autumn. You'll have our heavy-weight down jacket and sleeping bag.",
      },
      {
        icon: "plane",
        title: "Evacuation if you need it",
        text: "Rescue helicopters fly in the Khumbu, so make sure your travel insurance covers trekking up to 6,000 m and helicopter evacuation.",
      },
    ],
  },
  jiri: {
    headline: "Three weeks on foot from the middle hills to Everest Base Camp",
    safety: [
      {
        icon: "mountain",
        title: "Fitter before the altitude",
        text: "Nine days through the middle hills, mostly below 3,500 m, build your fitness before Namche, with more rest days at Namche and Dingboche.",
      },
      {
        icon: "warning",
        title: "We never push through altitude sickness",
        text: "Tell your guide about a headache, nausea or breathlessness. We never go higher with symptoms, and if they get worse, we go down.",
      },
      {
        icon: "poles",
        title: "Easy on your knees",
        text: "Many days climb and drop 800 to 1,500 m. We lend you trekking poles, and your guide sets a steady pace.",
      },
      {
        icon: "plane",
        title: "Help if you need it",
        text: "Between Jiri and Phakding, hospitals and airstrips are far away. Your guide plans the way out, and your insurance must cover helicopter evacuation.",
      },
    ],
  },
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
