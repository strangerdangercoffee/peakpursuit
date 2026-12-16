// Trek-specific FAQs shown on each trek's page (and as FAQPage structured data).
// Answers may contain [link text](href) links; they render as links on the page and as
// plain text in structured data.
// DRAFT: written from the trek data and docs/brand/trip-details.md. Raj to check before launch.
// Company-wide questions (cancellation, insurance details, visas, tipping) belong on a
// separate FAQ page, linked from here.

import type { Trek } from "./types";
import { ALL_TREKS } from "./index";
import { CLIMBING_GEAR } from "../addons";

export interface Faq {
  q: string;
  a: string;
}

export const TREK_FAQS: Record<string, Faq[]> = {
  gokyo: [
    {
      q: "How fit do I need to be?",
      a: "Fit enough to walk 4 to 7 hours a day on rocky trails, most days for nearly two weeks. You don't need climbing skills. [Fitness & safety](#fitness) has the numbers, and our [12-week training plan](/prepare#fitness) gets you ready.",
    },
    {
      q: "Is it quieter than the Everest Base Camp trail?",
      a: "Yes. Most people in the Khumbu head for base camp, so once you leave the main trail above Namche you'll see far fewer trekkers, and the teahouses are less crowded.",
    },
    {
      q: "Will I see Everest?",
      a: "Yes. From the top of Gokyo Ri (5,357 m) on day 8 you see Everest, Lhotse, Makalu and Cho Oyu, with the lakes and the Ngozumpa Glacier below you.",
    },
    {
      q: "Can I add Everest Base Camp?",
      a: "Yes. The Cho La pass joins Gokyo to the base camp trail. Our [Cho La Pass and Everest Base Camp](/treks/cho-la-pass-and-everest-base-camp) trek does both, and [Three High Passes](/treks/three-high-passes) adds Renjo La and Kongma La too.",
    },
    {
      q: "When is the best time to go?",
      a: "October and November have the clearest views from Gokyo Ri, with very cold nights at Gokyo. March to May is milder, though the lakes are often partly frozen until April.",
    },
    {
      q: "What's included for food and water?",
      a: "Three meals and three cups of tea or coffee a day, and drinking water for the whole trek. Snacks, other drinks, showers and charging you pay for in cash ([how much to bring](#essentials)).",
    },
    {
      q: "What gear do I need to bring?",
      a: "We lend you the big items: a heavy-weight down jacket, sleeping bag, duffel bag, trekking poles and microspikes. You bring boots, clothing and a daypack. The [packing list](#packing) has the rest, and you can [download it as a PDF](/treks/gokyo-lakes/packing-list).",
    },
    {
      q: "What if the Lukla flight is delayed?",
      a: "It happens often, so keep at least one spare day in Kathmandu before your flight home. Helicopters can sometimes fly when planes can't, and you can [upgrade to one](#upgrades) for either flight.",
    },
    {
      q: "Do I need travel insurance?",
      a: "Yes. Your policy must cover trekking up to 5,500 m and helicopter evacuation.",
    },
    {
      q: "How big are the groups? Can we go privately?",
      a: "Groups are up to 12 people. For a guide to yourselves, choose a [private trek](#upgrades) when you book.",
    },
    {
      q: "How do I book and pay?",
      a: "Pick your dates and pay a 50% deposit online, by card or US bank transfer. You pay the rest in cash when you arrive in Kathmandu.",
    },
  ],
  "3passes": [
    {
      q: "Is this trek right for me?",
      a: "It's our hardest trek without a summit climb. You should have trekked at altitude before, and be fit enough for 5 to 8 hours a day for nearly three weeks, with three pass days of 7 to 9 hours. [Fitness & safety](#fitness) has the numbers.",
    },
    {
      q: "Do I need climbing skills?",
      a: "No, but you need to be steady on snow, ice and loose rock. Cho La crosses a small glacier, where you'll wear the microspikes we lend you.",
    },
    {
      q: "Which way do we cross the passes?",
      a: "Renjo La on day 7, Cho La on day 10 and Kongma La on day 14. That way you start with the lowest pass and reach the highest, Kongma La (5,535 m), when you're best adjusted.",
    },
    {
      q: "Do we visit Everest Base Camp, Kalapathar and Gokyo?",
      a: "Yes. You spend two nights at Gokyo and climb Gokyo Ri on day 8. You visit Everest Base Camp on day 12, sleep at Gorak Shep, and climb Kalapathar (5,545 m) for sunrise the next morning.",
    },
    {
      q: "What happens if a pass is closed?",
      a: "Snow can close a pass for a day or more. Rest days at Lungden, Gokyo and Chhukung, and a reserve day at Lukla, give us room to wait. If it stays closed, your guide will plan a safe way around it with you.",
    },
    {
      q: "When is the best time to go?",
      a: "October is best, with clear skies and the passes mostly free of snow. Late April and May work too, with warmer days but more afternoon cloud and snow. November is colder and riskier on the passes, and we don't recommend winter or the monsoon.",
    },
    {
      q: "What's included for food and water?",
      a: "Three meals and three cups of tea or coffee a day. Drinking water is included everywhere except Gorak Shep. Snacks, other drinks, showers and charging you pay for in cash ([how much to bring](#essentials)).",
    },
    {
      q: "What gear do I need to bring?",
      a: "We lend you a heavy-weight down jacket, sleeping bag, duffel bag, trekking poles and microspikes. You bring boots, clothing and a daypack. The [packing list](#packing) has the rest, and you can [download it as a PDF](/treks/three-high-passes/packing-list).",
    },
    {
      q: "What if the Lukla flight is delayed?",
      a: "It happens often. The itinerary already has a reserve day at Lukla, but keep a spare day in Kathmandu before your flight home too. You can [upgrade to a helicopter](#upgrades) for either flight.",
    },
    {
      q: "Do I need travel insurance?",
      a: "Yes. Your policy must cover trekking up to 6,000 m and helicopter evacuation.",
    },
    {
      q: "How do I book and pay?",
      a: "Pick your dates and pay a 50% deposit online, by card or US bank transfer. You pay the rest in cash when you arrive in Kathmandu.",
    },
  ],
  ebc: [
    {
      q: "How fit do I need to be?",
      a: "Fit enough to walk 5 to 8 hours a day on rocky trails, most days for two weeks. You don't need climbing skills. [Fitness & safety](#fitness) has the numbers, and our [12-week training plan](/prepare#fitness) gets you ready.",
    },
    {
      q: "Will I get altitude sickness?",
      a: "Anyone can, however fit they are, so the itinerary builds in rest days to let your body adjust ([how we keep you safe](#fitness)). Tell your guide about a headache, nausea or breathlessness straight away. We never go higher with symptoms.",
    },
    {
      q: "Do we sleep at Everest Base Camp?",
      a: "No. You visit base camp on day 10 and sleep at Gorak Shep, the last teahouses, about two hours' walk away. Next morning you climb Kalapathar (5,545 m) for sunrise over Everest.",
    },
    {
      q: "When is the best time to go?",
      a: "October and November have the clearest skies and cold nights. March to May is warmer, and base camp fills with expedition tents. In autumn the camp is mostly empty, which some people prefer.",
    },
    {
      q: "What's included for food and water?",
      a: "Three meals and three cups of tea or coffee a day. Drinking water is included everywhere except Gorak Shep. Snacks, other drinks, showers and charging you pay for in cash ([how much to bring](#essentials)).",
    },
    {
      q: "What gear do I need to bring?",
      a: "We lend you the big items: a heavy-weight down jacket, sleeping bag, duffel bag, trekking poles and microspikes. You bring boots, clothing and a daypack. The [packing list](#packing) has the rest, and you can [download it as a PDF](/treks/everest-base-camp/packing-list).",
    },
    {
      q: "What if the Lukla flight is delayed?",
      a: "It happens often, so keep at least one spare day in Kathmandu before your flight home. Helicopters can sometimes fly when planes can't, and you can [upgrade to one](#upgrades) for either flight.",
    },
    {
      q: "Do I need travel insurance?",
      a: "Yes. Your policy must cover trekking up to 5,600 m and helicopter evacuation.",
    },
    {
      q: "How big are the groups? Can we go privately?",
      a: "Groups are up to 12 people. For a guide to yourselves, choose a [private trek](#upgrades) when you book.",
    },
    {
      q: "How do I book and pay?",
      a: "Pick your dates and pay a 50% deposit online, by card or US bank transfer. You pay the rest in cash when you arrive in Kathmandu.",
    },
  ],
};

/**
 * Questions only one trek gets, written for that trek. The standard questions (food, gear,
 * flights, insurance, groups, booking) are added after them from the trek's own data.
 */
export const TREK_SPECIFIC_FAQS: Record<string, Faq[]> = {
  "tibet-everest-north-base-camp": [
    { q: "How hard is it?", a: "The walking is short and easy. The hard part is altitude: you sleep at about 5,000 m at Rongbuk. Road days can be 7 to 8 hours." },
    { q: "What permits and visa do I need?", a: "A Tibet Travel Permit, which our partner agency applies for, and a China group visa, processed in Kathmandu before you fly. A visa from your home country isn't valid for entering Tibet from Nepal." },
    { q: "How do we get there?", a: "You fly from Kathmandu to Lhasa, about 1 hour 20 minutes. The overland border crossings from Nepal have been closed or restricted since the August 2026 flood. You spend a few nights in Kathmandu first while the group visa is processed." },
    { q: "Do we walk to base camp?", a: "The road goes most of the way. You walk from Rongbuk Monastery toward base camp in the morning, about 2 to 3 hours. For a longer walk, see [Tingri to Everest Base Camp](/treks/tingri-to-everest-base-camp-trek)." },
    { q: "When is the best time to go?", a: "April to October. May, June, September and early October are usually the most settled. Tibet often closes to foreign visitors for a few weeks around March." },
  ],
  "tibet-kailash-kora": [
    { q: "How fit do I need to be?", a: "Fit enough for several days of 6 to 9 hours in a row, ideally with time above 4,000 m before. Train for 8 to 12 weeks, get a medical check and ask your doctor about altitude medication." },
    { q: "What permits and visa do I need?", a: "A Tibet Travel Permit, which our partner agency applies for, and a China group visa, processed in Kathmandu before you fly. A visa from your home country isn't valid for entering Tibet from Nepal. Kailash and Lake Manasarovar also need border-area permits, which the agency arranges." },
    { q: "How hard is the Drolma La day?", a: "It's 22 to 24 km and 8 to 10 hours, climbing about 600 m to the pass at about 5,630 m. You can hire a porter or yak for your bag locally." },
    { q: "How do we get there?", a: "You fly from Kathmandu to Lhasa, about 1 hour 20 minutes. The overland border crossings from Nepal have been closed or restricted since the August 2026 flood. You spend a few nights in Kathmandu first while the group visa is processed." },
    { q: "When is the best time to go?", a: "May to early October. Outside that, the Drolma La can hold heavy snow." },
  ],
  "tibet-ganden-samye": [
    { q: "How fit do I need to be?", a: "Fit enough for 5 to 8 hours a day on consecutive days, with climbs of about 600 m and steep, loose descents. You should have done a multi-day trek before, ideally above 4,000 m." },
    { q: "What permits and visa do I need?", a: "A Tibet Travel Permit, which our partner agency applies for, and a China group visa, processed in Kathmandu before you fly. A visa from your home country isn't valid for entering Tibet from Nepal." },
    { q: "Where do we sleep?", a: "Hotels in Lhasa, then four nights camping with a camp crew and pack animals, and a guesthouse at Samye. Bring a sleeping bag good to about -10°C." },
    { q: "How do we get there?", a: "You fly from Kathmandu to Lhasa, about 1 hour 20 minutes. The overland border crossings from Nepal have been closed or restricted since the August 2026 flood. You spend a few nights in Kathmandu first while the group visa is processed." },
    { q: "When is the best time to go?", a: "May to October. Snow, hail and rain are possible on the passes in any month." },
  ],
  "tibet-tingri-everest-trek": [
    { q: "How fit do I need to be?", a: "Fit enough for 5 to 8 hour days back to back, including a 21 km pass day above 5,000 m. Camping experience and previous time above 4,000 m are strongly recommended." },
    { q: "What permits and visa do I need?", a: "A Tibet Travel Permit, which our partner agency applies for, and a China group visa, processed in Kathmandu before you fly. A visa from your home country isn't valid for entering Tibet from Nepal." },
    { q: "How is it different from driving to base camp?", a: "You walk about 70 km over the Lamna La instead of driving, with four nights camping in yak-herding valleys. The [drive version](/treks/everest-north-base-camp-lhasa-to-rongbuk) is easier." },
    { q: "How do we get there?", a: "You fly from Kathmandu to Lhasa, about 1 hour 20 minutes. The overland border crossings from Nepal have been closed or restricted since the August 2026 flood. You spend a few nights in Kathmandu first while the group visa is processed." },
    { q: "When is the best time to go?", a: "May to June and September to October. Streams run higher in the summer rains." },
  ],
  "bhutan-druk-path": [
    { q: "Is this a good first trek in Bhutan?", a: "Yes. The walking days are short, and you don't need altitude experience, though you'll sleep at about 4,000 m. Two to three months of regular hiking beforehand is enough for most people." },
    { q: "Do I need a visa?", a: "Yes: a Bhutan visa (US$40) and the Sustainable Development Fee of US$100 per adult per night, both paid when the visa is applied for. Our estimated price includes them. Indian, Bangladeshi and Maldivian citizens have different rules." },
    { q: "How do we get there?", a: "You fly from Kathmandu to Paro, about an hour, on Drukair or Bhutan Airlines. Paro flights depend on visibility, so leave a spare day at each end." },
    { q: "Where do we sleep?", a: "Hotels in Paro, Haa and Thimphu, and five nights camping with a Bhutanese cook and crew." },
    { q: "When is the best time to go?", a: "Mid-September to mid-November has the clearest skies. Late March to early June is good too, with rhododendrons in flower." },
  ],
  "bhutan-jomolhari": [
    { q: "How fit do I need to be?", a: "Fit enough for 6 to 9 hours on consecutive days, with climbs of 700 to 900 m. Nights at 3,500 m or higher before help but aren't essential." },
    { q: "Do I need a visa?", a: "Yes: a Bhutan visa (US$40) and the Sustainable Development Fee of US$100 per adult per night, both paid when the visa is applied for. Our estimated price includes them. Indian, Bangladeshi and Maldivian citizens have different rules." },
    { q: "Will I see Jomolhari?", a: "From Jangothang, where you spend two nights below Jomolhari (about 7,300 m) and Jichu Drake, if the weather's clear." },
    { q: "How do we get there?", a: "You fly from Kathmandu to Paro, about an hour, on Drukair or Bhutan Airlines. Paro flights depend on visibility, so leave a spare day at each end." },
    { q: "When is the best time to go?", a: "Mid-September to November is the main window. April and May are possible, but the passes can hold snow." },
  ],
  "bhutan-laya-gasa": [
    { q: "How fit do I need to be?", a: "Fit enough for 6 to 8 hours a day for 12 trekking days, with several climbs of 700 to 900 m at altitude. Experience above 3,500 m and cold-weather camping are strongly recommended." },
    { q: "Do I need a visa?", a: "Yes: a Bhutan visa (US$40) and the Sustainable Development Fee of US$100 per adult per night, both paid when the visa is applied for. Our estimated price includes them. Indian, Bangladeshi and Maldivian citizens have different rules." },
    { q: "What's Laya like?", a: "It's one of Bhutan's highest villages, home to the Layap people, known for their conical bamboo hats. You spend two nights there." },
    { q: "How do we get there?", a: "You fly from Kathmandu to Paro, about an hour, on Drukair or Bhutan Airlines. Paro flights depend on visibility, so leave a spare day at each end." },
    { q: "When is the best time to go?", a: "Mid-September to November is the main window. April to June is possible, but the high passes can hold snow into May." },
  ],
  "bhutan-dagala-thousand-lakes": [
    { q: "How fit do I need to be?", a: "Fit enough for 4 to 8 hours a day on rough, sometimes pathless ground, with climbs of 500 to 900 m and a long final day. Three months of regular hill walking is a good base." },
    { q: "Do I need a visa?", a: "Yes: a Bhutan visa (US$40) and the Sustainable Development Fee of US$100 per adult per night, both paid when the visa is applied for. Our estimated price includes them. Indian, Bangladeshi and Maldivian citizens have different rules." },
    { q: "Will we see other trekkers?", a: "Very few. You camp by small alpine lakes and pass yak herders' camps rather than other groups." },
    { q: "How do we get there?", a: "You fly from Kathmandu to Paro, about an hour, on Drukair or Bhutan Airlines. Paro flights depend on visibility, so leave a spare day at each end." },
    { q: "When is the best time to go?", a: "Mid-September to November has the clearest views. April to June is good for flowers, but snow can close the high ground outside the main seasons." },
  ],
  "bhutan-bumthang-owl": [
    { q: "Is this a good first trek?", a: "Yes. It's three short days of 3 to 6 hours on forest trails, below 3,900 m. You need ordinary walking fitness and to be comfortable on long road days." },
    { q: "Do I need a visa?", a: "Yes: a Bhutan visa (US$40) and the Sustainable Development Fee of US$100 per adult per night, both paid when the visa is applied for. Our estimated price includes them. Indian, Bangladeshi and Maldivian citizens have different rules." },
    { q: "How much of the trip is driving?", a: "Quite a lot: four days on the road across central Bhutan to Bumthang, with stops at dzongs and passes, and a flight back to Paro at the end." },
    { q: "How do we get there?", a: "You fly from Kathmandu to Paro, about an hour, on Drukair or Bhutan Airlines. Paro flights depend on visibility, so leave a spare day at each end." },
    { q: "When is the best time to go?", a: "Mid-September to November and April to June. Summer is wet, with leeches, and winter can bring snow." },
  ],
  "bhutan-snowman": [
    { q: "What experience do I need?", a: "You should already have done a multi-day trek over a pass above 4,500 m, be used to cold camping and be able to walk 6 to 9 hours a day for weeks. Doing the [Laya Gasa Trek](/treks/laya-gasa-trek) first is a good idea." },
    { q: "What are the chances of finishing?", a: "We found no official figures, but guides describe a large share of starters stopping early, with some estimates around half. Altitude, cold and snow are the usual reasons." },
    { q: "Do I need a visa?", a: "Yes: a Bhutan visa (US$40) and the Sustainable Development Fee of US$100 per adult per night, both paid when the visa is applied for. Our estimated price includes them. Indian, Bangladeshi and Maldivian citizens have different rules." },
    { q: "Why only mid-September to October?", a: "That's the short window when the high passes are most likely to be clear of snow. Outside it, the route is often closed." },
    { q: "How do we get there?", a: "You fly from Kathmandu to Paro, about an hour, on Drukair or Bhutan Airlines. Paro flights depend on visibility, so leave a spare day at each end." },
  ],
  "kangchenjunga-north-base-camp": [
    { q: "How fit do I need to be?", a: "Fit enough for 6 to 8 hours on consecutive days, including a 1,300 m descent. You don't need technical skills, but trekking above 3,500 m before helps: you sleep above 4,000 m for four nights. Train for 8 to 12 weeks." },
    { q: "Do I need a special permit?", a: "Yes: a Kangchenjunga restricted area permit and the conservation area permit, and a licensed guide has to be with you. We arrange both. Since March 2026 you no longer need a second trekker to get the permit." },
    { q: "How do we get to the start?", a: "You fly from Kathmandu to Bhadrapur (about 45 minutes), then spend two days on long, unpaved roads by jeep via Phidim and Taplejung to Sekathum." },
    { q: "What's the day to Pangpema like?", a: "It's a day hike from Lhonak, 7 to 9 hours there and back, to the north base camp at about 5,140 m below Kangchenjunga's north face. We turn back if the weather closes in." },
    { q: "When is the best time to go?", a: "Late September to November and March to May are the most settled. The monsoon makes the trails wet and landslide-prone, and in winter heavy snow closes the high passes and many lodges above Ghunsa shut." },
  ],
  "kangchenjunga-south-base-camp": [
    { q: "How fit do I need to be?", a: "Fit enough for 6 to 8 hours a day with a lot of up and down: some days climb 800 to 900 m and drop over 1,000 m. Train for 8 to 12 weeks with hills, stairs and back-to-back days." },
    { q: "Do I need a special permit?", a: "Yes: a Kangchenjunga restricted area permit and the conservation area permit, and a licensed guide has to be with you. We arrange both. Since March 2026 you no longer need a second trekker to get the permit." },
    { q: "How do we get to the start?", a: "You fly from Kathmandu to Bhadrapur (about 45 minutes), drive to Ilam for the night, then take a jeep to the Khandembe roadhead." },
    { q: "Will I be camping?", a: "On at least three nights: near the roadhead, at Omje Khola and at the forest camp halfway to Tseram. The rest are simple lodges and homestays." },
    { q: "When is the best time to go?", a: "Late September to November and March to May are the most settled. The monsoon makes the trails wet and landslide-prone, and in winter heavy snow closes the high passes and many lodges above Ghunsa shut." },
  ],
  "kangchenjunga-circuit": [
    { q: "How fit do I need to be?", a: "Very fit: 6 to 9 hours on consecutive days, a pass day of 8 to 9 hours and long descents of over 1,000 m. Nothing is technical. Train for 12 weeks or more, ideally after a previous trek above 4,000 m." },
    { q: "Do I need a special permit?", a: "Yes: a Kangchenjunga restricted area permit and the conservation area permit, and a licensed guide has to be with you. We arrange both. Since March 2026 you no longer need a second trekker to get the permit." },
    { q: "Why does it take 22 days?", a: "It joins both base camp treks with the pass crossing from Selele to Tseram. The north side comes first, so you're acclimatized before the passes." },
    { q: "What if the passes are closed?", a: "There's a spare day at Tseram for a one-day delay. If snow keeps them closed, we walk back down the Ghunsa valley to Sekathum and miss the south side." },
    { q: "When is the best time to go?", a: "Late September to November and March to May are the most settled. The monsoon makes the trails wet and landslide-prone, and in winter heavy snow closes the high passes and many lodges above Ghunsa shut." },
  ],
  "makalu-base-camp": [
    { q: "How fit do I need to be?", a: "Very fit: most days are 5 to 7 hours on steep, rocky or stepped ground, with long descents. You should have done a multi-day trek above 4,000 m, such as Everest Base Camp or Manaslu. Start training three to four months ahead." },
    { q: "How remote is it?", a: "Very. Only a few hundred trekkers reach the Barun Valley each year. Above Tashigaon there are just a handful of small, simple lodges and little or no phone signal." },
    { q: "Do I need a special permit?", a: "Yes. You need a Makalu Barun National Park permit and the local municipality fee, and part of the route is a restricted area that needs a licensed guide. We arrange all of them." },
    { q: "How do we get to the start?", a: "You fly from Kathmandu to Tumlingtar (about 35 minutes) and take a jeep to Num. The road bridge between Num and Seduwa collapsed in February 2026, so we walk that section. If the Tumlingtar flight is cancelled, we fly to Biratnagar or drive instead." },
    { q: "When is the best time to go?", a: "Late September to November is the most settled. March to May brings rhododendrons, but more cloud and more snow on the ridge passes. The monsoon brings leeches, landslides and cancelled flights, and winter snow closes the passes." },
  ],
  "makalu-base-camp-express": [
    { q: "Is the shorter schedule right for me?", a: "Only if you've trekked above 4,500 m recently and adapted well. It drops two rest days. If you've ever had altitude sickness, choose the 21-day [Makalu Base Camp](/treks/makalu-base-camp) trek instead." },
    { q: "How fit do I need to be?", a: "Very fit: 5 to 8 hours on steep, rocky ground most days, and a very long descent on day 15. Train for three to four months with long hill walks and back-to-back days." },
    { q: "Do I need a special permit?", a: "Yes. You need a Makalu Barun National Park permit and the local municipality fee, and part of the route is a restricted area that needs a licensed guide. We arrange all of them." },
    { q: "How do we get to the start?", a: "You fly from Kathmandu to Tumlingtar (about 35 minutes) and drive to Seduwa. The road bridge between Num and Seduwa collapsed in February 2026; if it's still down, we walk from Num and add a day." },
    { q: "When is the best time to go?", a: "Late September to November is the most settled. March to May brings rhododendrons, but more cloud and more snow on the ridge passes. The monsoon brings leeches, landslides and cancelled flights, and winter snow closes the passes." },
  ],
  "makalu-sherpani-col-amphu-labtsa": [
    { q: "What experience do I need?", a: "You should have climbed or trekked above 5,500 m before, on a peak such as Island Peak or Mera Peak, and be confident with crampons, an ice axe, a harness, an ascender on fixed ropes and abseiling. We check your experience before we accept a booking." },
    { q: "Do I need my own climbing gear?", a: "Yes: mountaineering boots, crampons, harness, helmet, ice axe, ascender and carabiners, and a sleeping bag rated to -30°C. Tell us when you book what you already have." },
    { q: "What if the weather closes the cols?", a: "There are reserve days at Baruntse Base Camp and Amphu Labtsa Base Camp. Before the Sherpani Col, the fallback is to walk back out down the Barun Valley; your guide makes that call at Sherpani Col Base Camp." },
    { q: "How do we get there and back?", a: "You fly from Kathmandu to Tumlingtar and drive to Num. You finish in the Khumbu and fly home from Lukla." },
    { q: "When is the best time to go?", a: "October and November are the most reliable. April and May are possible, but the cols usually hold more snow. We don't run it in winter or the monsoon." },
  ],
  "manaslu-circuit": [
    { q: "How fit do I need to be?", a: "Fit enough for 6 to 8 hours a day and climbs of 800 to 1,000 m. Trekking above 3,500 m before helps but isn't required. Train for 8 to 12 weeks with hills or stairs and some long weekend hikes." },
    { q: "Do I need a special permit?", a: "Yes. Manaslu is a restricted area, so you need a restricted area permit and the Manaslu Conservation Area permit, plus the Annapurna Conservation Area permit for the way out over Larkya La. We arrange them all. A licensed guide has to be with you, but since March 2026 you no longer need a second trekker to get the permit." },
    { q: "Is the trail open after the 2026 floods?", a: "Floods in September and October 2026 damaged bridges and parts of the lower trail. The main Manaslu route reopened in late October with temporary crossings. We check the route with local officials before every departure and change the start or dates if we need to." },
    { q: "How hard is the Larkya La day?", a: "It's the longest day: you leave Dharamsala around 4 a.m., climb about 650 m to the pass and drop about 1,400 m to Bimthang, 8 to 10 hours in all, often in cold wind." },
    { q: "When is the best time to go?", a: "Late September to November is the most reliable for the pass. March to May is warmer, with rhododendrons, but more cloud. Winter snow often closes Larkya La, and the monsoon brings landslides." },
  ],
  "manaslu-tsum-valley": [
    { q: "Is the Tsum Valley open?", a: "As of late October 2026, no. A flood swept away a bridge between Lokpa and Chumling. We'll only run this trek once the route has reopened and our team has checked it, so message us for the latest." },
    { q: "How fit do I need to be?", a: "Fit enough for 5 to 7 hours a day on steep, uneven ground and climbs of 600 to 800 m. Some paths are narrow above the river, so a head for heights helps. Train for 6 to 10 weeks with hills or stairs." },
    { q: "Do I need a special permit?", a: "Yes. Manaslu is a restricted area, so you need a restricted area permit and the Manaslu Conservation Area permit. We arrange them all. A licensed guide has to be with you, but since March 2026 you no longer need a second trekker to get the permit." },
    { q: "Can we visit the monasteries?", a: "Yes. You spend two nights at Mu Gompa and pass Rachen Gompa, a nunnery, on the way down. Your guide will show you how to visit respectfully." },
    { q: "When is the best time to go?", a: "Late September to November and March to May. With no high pass, the season is a little longer than on the circuit, but winter is cold and the monsoon brings landslides." },
  ],
  "manaslu-base-camp": [
    { q: "How fit do I need to be?", a: "Fit enough for 6 to 7 hours on consecutive days, and a base camp day that climbs about 1,270 m on loose ground. Strong legs and knees help. Train for 8 to 10 weeks with hills or stairs." },
    { q: "Do I need climbing experience?", a: "No. The base camp day is a long, steep hike on moraine, not a climb." },
    { q: "Is the trail open after the 2026 floods?", a: "Floods in September and October 2026 damaged bridges and parts of the lower trail. The main Manaslu route reopened in late October with temporary crossings. We check the route with local officials before every departure and change the start or dates if we need to." },
    { q: "Can I cross Larkya La instead of walking back?", a: "Yes. The [Manaslu Circuit over Larkya La](/treks/manaslu-circuit-over-larkya-la) follows the same trail to Samagaun, then crosses the pass instead of walking back down." },
    { q: "When is the best time to go?", a: "Late September to November has the clearest views. March to May is warmer, with rhododendrons but more cloud. We don't recommend winter or the monsoon." },
  ],
  "manaslu-circuit-tsum-valley": [
    { q: "Is the Tsum Valley open?", a: "As of late October 2026, no. A flood swept away a bridge between Lokpa and Chumling. We'll only run the Tsum part of this trek once the route has reopened and our team has checked it, so message us for the latest." },
    { q: "How fit do I need to be?", a: "Fit enough for 5 to 7 hours a day for over three weeks, with climbs of 800 to 1,000 m. Trekking above 3,500 m before helps. Train for 10 to 12 weeks, including some back-to-back hiking days." },
    { q: "Why does it take 24 days?", a: "It's two treks joined: up the Tsum Valley to Mu Gompa and back to the main trail, then the full Manaslu Circuit over Larkya La." },
    { q: "How hard is the Larkya La day?", a: "It's the longest day: you leave Dharamsala around 4 a.m., climb about 650 m to the pass and drop about 1,400 m to Bimthang, 8 to 10 hours in all, often in cold wind." },
    { q: "When is the best time to go?", a: "Late September to November is the most reliable for the pass. March to May is warmer, with rhododendrons, but more cloud. Winter snow often closes Larkya La, and the monsoon brings landslides." },
  ],
  "langtang-valley": [
    { q: "How fit do I need to be?", a: "Fit enough for 5 to 7 hours a day on uneven trail, and a steady 3 to 4 hour climb on the Tserko Ri day. You don't need any technical experience. Weekly hikes with a pack and some stair or hill work for 8 to 12 weeks beforehand will help." },
    { q: "Is it safe to go after the 2026 flood?", a: "The flood came down the Bhote Koshi, not the Langtang Khola, and the trail from Syabrubesi to Kyanjin Gompa was reported undamaged. The August 2026 flood damaged the road and bridges around Syabrubesi, so access has been changing. We confirm it 48 hours before departure and start from Dhunche or Thulo Syabru if we need to." },
    { q: "Do I have to climb Tserko Ri?", a: "No. It's a long day of 7 to 8 hours. You can rest at Kyanjin Gompa instead, or take a shorter walk with your guide." },
    { q: "How do we get to the start?", a: "A private jeep from Kathmandu takes 7 to 8 hours to Syabrubesi. We confirm it 48 hours before departure and start from Dhunche or Thulo Syabru if we need to." },
    { q: "When is the best time to go?", a: "October and November have the clearest skies. March to May is warmer, with rhododendrons in the lower forest. Winter brings snow above 3,000 m, and the monsoon brings leeches and landslides." },
  ],
  "langtang-gosaikunda-helambu": [
    { q: "How fit do I need to be?", a: "Fit enough for 6 to 8 hours a day on consecutive days, with long descents of 1,000 m or more. You should have done a multi-day trek before. Train with long hikes and back-to-back days for at least three months." },
    { q: "Why does it take 19 days?", a: "Shorter versions climb more than 1,000 m to Gosaikunda in one day. We walk back down to Dhunche after Kyanjin Gompa and climb to the lakes in short stages, with a rest day there before the pass." },
    { q: "How hard is the Laurebina La day?", a: "It's 7 to 8 hours from Gosaikunda, over the pass at about 4,610 m and down to Ghopte, with steep and exposed sections." },
    { q: "How do we get there and back?", a: "A private jeep takes you from Kathmandu to Syabrubesi, 7 to 8 hours. You finish at Sundarijal on the edge of the Kathmandu Valley, a short drive from the city. The August 2026 flood damaged the road and bridges around Syabrubesi, so access has been changing. We confirm it 48 hours before departure and start from Dhunche or Thulo Syabru if we need to." },
    { q: "When is the best time to go?", a: "October and November are the most reliable. In spring, Laurebina La can hold snow into April. We don't recommend winter or the monsoon." },
  ],
  "langtang-gosaikunda": [
    { q: "Is this a good first trek at altitude?", a: "Yes, if you can walk 3 to 6 hours a day on steep, rocky trail. The slow schedule is built for people who haven't been this high before." },
    { q: "Why is Gosaikunda sacred?", a: "Hindus say Shiva made the lake to cool his throat after swallowing poison, and Buddhists also hold it sacred. At the Janai Purnima full moon in August, thousands of pilgrims come to bathe." },
    { q: "Can I add the Langtang Valley?", a: "Yes. [Langtang, Gosaikunda and Helambu](/treks/langtang-gosaikunda-and-helambu) goes up the Langtang Valley first, then over Laurebina La and down through Helambu." },
    { q: "How do we get to the start?", a: "A private jeep from Kathmandu to Dhunche takes 6 to 7 hours. Since the August 2026 flood, Dhunche has been the more reliable road. We confirm it 48 hours before departure." },
    { q: "When is the best time to go?", a: "October and November have the clearest views. March to May is good too, though the lakes can still be frozen in early spring. In winter there's snow above 3,000 m." },
  ],
  "langtang-tamang-heritage": [
    { q: "Is this a good first trek?", a: "Yes. You never sleep above about 2,600 m. Days are 5 to 7 hours with long climbs and descents, so regular hill walking for 4 to 6 weeks beforehand helps." },
    { q: "What are the homestays like?", a: "You stay with Tamang families in their homes or small village lodges, eat what the family cooks and sleep in simple rooms. Bathrooms are basic." },
    { q: "Was the trail affected by the 2026 flood?", a: "Yes, in places. Thuman and Briddim were among the villages damaged, and the road to Syabrubesi was cut. We check trails, bridges and homestays with local contacts before every departure and may change the route." },
    { q: "Can I do it in winter?", a: "Yes. It's low enough to walk from December to February, though the Nagthali ridge can have snow." },
    { q: "When is the best time to go?", a: "October to November and March to May. Winter works too. We don't recommend the monsoon, when trails are muddy and landslides are common." },
  ],
  "langtang-ganja-la": [
    { q: "How fit do I need to be?", a: "Very fit, with previous trekking above 4,500 m or a pass crossing behind you. Expect 6 to 10 hour days, cold nights in tents above 4,000 m and steep snow near the top of the pass." },
    { q: "What's the camping like?", a: "Four nights in tents at Ngegang, Keldang and Dukpu, with a cook and camp crew. We bring the tents, mattresses and kitchen. Nights are well below freezing." },
    { q: "Do I need crampons?", a: "Yes. Ganja La is usually snowy or icy near the top, and there may be a short fixed rope. Tell us when you book whether you're bringing your own." },
    { q: "What if the weather is bad?", a: "There's a spare day at Ngegang camp. If the pass still isn't safe, your guide decides whether to wait or turn back down the Langtang Valley." },
    { q: "When is the best time to go?", a: "Mid-October to November is the most reliable. April and May are possible, but the pass usually has more snow. We don't run it in winter or the monsoon." },
  ],
  "annapurna-poon-hill": [
    { q: "Is this a good first trek?", a: "Yes. You never sleep higher than 2,860 m and you don't need any trekking experience. Expect 4 to 6 hours of walking a day, with one long climb on stone steps." },
    { q: "How hard is the climb to Ghorepani?", a: "It's the big day: about 1,300 m up a long stone staircase through Ulleri, 5 to 6 hours of walking. A few weeks of stair practice beforehand makes it much easier." },
    { q: "How do we get to the start?", a: "You drive from Kathmandu to Pokhara (6 to 7 hours, or fly for an extra cost), then about an hour to Nayapul. At the end, a jeep takes you from Ghandruk back to Pokhara." },
    { q: "Can I make it longer?", a: "Yes. [Khopra Ridge](/treks/khopra-ridge-and-khayer-lake) and [Annapurna Base Camp](/treks/annapurna-base-camp) start the same way and go further into the mountains." },
    { q: "When is the best time to go?", a: "October and November and March to May have the clearest sunrises, and the rhododendrons above Ulleri flower in late March and April. Winter mornings are cold but fine for walking. The monsoon is wet, with leeches." },
  ],
  "annapurna-mardi-himal": [
    { q: "How fit do I need to be?", a: "Fit enough for 4 to 7 hours a day, with steep climbs through the forest. It can be a first trek if you train on hills or stairs for a few weeks beforehand." },
    { q: "How is it different from Annapurna Base Camp?", a: "Annapurna Base Camp follows the river into the Sanctuary. Mardi Himal stays high on the ridge to the east, with fewer people and simpler lodges, and a closer view of Machhapuchhre." },
    { q: "Do we go to Mardi Himal Base Camp?", a: "We plan for the Upper Viewpoint at about 4,200 m. If you feel well and the weather is good, your guide may continue toward base camp." },
    { q: "How do we get to the start?", a: "You drive from Kathmandu to Pokhara (6 to 7 hours, or fly for an extra cost), then about an hour to Kande. At the end you walk down to Siding and drive back to Pokhara." },
    { q: "When is the best time to go?", a: "Mid-October to November and March to early May have the clearest views of Machhapuchhre. The ridge is cold and often snowy from December to February, and cloudy in the monsoon." },
  ],
  "annapurna-khopra-ridge": [
    { q: "How fit do I need to be?", a: "Fit enough for 5 to 7 hours of steady climbing on several days, and you should have done a multi-day trek before. The long descent to Swanta is hard on the knees." },
    { q: "What are community lodges?", a: "The lodges on the ridge are owned and run by local villages, and their income pays for community projects such as schools. They're small and simple, so we book them ahead." },
    { q: "Do I have to go to Khayer Lake?", a: "No, it's optional: an 8 to 9 hour round trip from Khopra Danda. You can rest at the lodge instead." },
    { q: "How do we get to the start?", a: "You drive from Kathmandu to Pokhara (6 to 7 hours, or fly for an extra cost), then about an hour and a half to Nayapul. At the end you walk down to Tikhedhunga and drive back to Pokhara." },
    { q: "When is the best time to go?", a: "Late September to November and March to May. The ridge can be snowbound in winter, and Khayer Lake may still be partly frozen in early spring. We don't recommend the monsoon." },
  ],
  "annapurna-base-camp": [
    { q: "How fit do I need to be?", a: "Fit enough for 5 to 7 hours a day on steep stone steps, ten days in a row. Training with stairs and a light pack helps more than running. You don't need any technical experience." },
    { q: "Do we sleep at Annapurna Base Camp?", a: "Yes, on day 8, after a night at Machhapuchhre Base Camp. You watch sunrise on the peaks the next morning before heading down." },
    { q: "Are there hot springs?", a: "Yes, at Jhinu Danda on day 10, a short walk below the village by the river." },
    { q: "How do we get to the start?", a: "You drive from Kathmandu to Pokhara (6 to 7 hours, or fly for an extra cost), then about an hour and a half to Nayapul. You walk back out to Nayapul at the end and drive to Pokhara." },
    { q: "When is the best time to go?", a: "October and November for the clearest air, and March to May for warmer days and rhododendrons. The Sanctuary is cold, with avalanche risk, in winter and early spring, and wet in the monsoon." },
  ],
  "annapurna-circuit": [
    { q: "How fit do I need to be?", a: "Strong fitness and some trekking at altitude before. You'll walk 5 to 7 hours a day for ten days, plus a pass day of 9 to 11 hours that starts before dawn." },
    { q: "Is the Circuit still worth doing with the new roads?", a: "Yes. A jeep road now follows much of the valley, so we drive the first leg to Jagat and the last from Jomsom, and walk footpaths and the high route through Ghyaru and Ngawal in between. Manang to Muktinath, over Thorong La, is still all on foot." },
    { q: "How hard is the Thorong La day?", a: "It's the longest day: 9 to 11 hours from Thorong Phedi, climbing about 1,000 m to the pass in the dark and cold, then dropping about 1,600 m to Muktinath." },
    { q: "How do we get back?", a: "From Jomsom we fly to Pokhara when flights are running (about 20 minutes), or drive by jeep, which takes a full day." },
    { q: "When is the best time to go?", a: "October to mid-November is the most settled. Late March to May is also good, though Thorong La can hold snow into April. We don't cross the pass in winter or the monsoon." },
  ],
  "annapurna-tilicho-lake": [
    { q: "How fit do I need to be?", a: "Very fit, with trekking above 4,000 m behind you. Several days are 6 to 9 hours, the lake day is about 8 hours above 4,000 m, and the Thorong La day is longer still." },
    { q: "How is it different from the classic Circuit?", a: "It adds two days: a detour from Manang through the quiet Khangsar valley to Tilicho Lake (4,919 m), rejoining the main trail at Yak Kharka before Thorong La." },
    { q: "How hard is the Tilicho Lake day?", a: "A 7 to 8 hour round trip from base camp, climbing about 770 m above 4,000 m. The wind picks up after midday, so we start early." },
    { q: "How do we get back?", a: "From Jomsom we fly to Pokhara when flights are running (about 20 minutes), or drive by jeep, which takes a full day." },
    { q: "When is the best time to go?", a: "October to mid-November is the most settled. April and May are possible, but the trail to the lake may still hold snow in April. We don't recommend winter or the monsoon." },
  ],
  kalapathar: [
    { q: "How fit do I need to be?", a: "Fit enough for 5 to 7 hours of walking on most days. You don't need climbing skills, but you climb Kalapathar in the dark at over 5,000 m, so trekking at altitude before helps." },
    { q: "How is this different from the Everest Base Camp trek?", a: "It's the same route, a day shorter. You visit base camp on day 9, climb Kalapathar for sunrise on day 10 and walk back through Pheriche. [Everest Base Camp](/treks/everest-base-camp) has an extra night in Namche." },
    { q: "What time do we start the climb?", a: "Around 4 or 5 am, depending on the season, so you reach the top in time for sunrise. It takes about 2 to 3 hours to climb." },
    { q: "When is the best time to go?", a: "October and November and March to May have the clearest mornings. Nights are coldest in late autumn, and cloud can hide the view in any season." },
  ],
  lobuche: [
    { q: "Do I need climbing experience?", a: "You don't need to be a mountaineer, but you should be very fit, have trekked above 5,000 m, and ideally have worn crampons before. Your guide teaches the rest on the skills day." },
    { q: "What's summit day like?", a: "You leave high camp around 2 or 3 am, climb rock and snow on fixed ropes to the summit ridge, and come back down the same way. Expect 8 to 11 hours." },
    { q: "When is the best time to go?", a: "Late September to November and April to May. Autumn is steadier but very cold at high camp. Spring is warmer, with more cloud and wind. We don't climb in winter or the monsoon." },
  ],
  island: [
    { q: "Do I need climbing experience?", a: "You don't need to be a mountaineer, but you should be very fit, have trekked above 5,000 m, and ideally have worn crampons before. Your guide teaches the rest on the skills day." },
    { q: "What's summit day like?", a: "You leave high camp in the small hours, cross the glacier, climb the steep headwall on fixed ropes to the narrow summit ridge, then come all the way down to base camp. Expect 10 to 12 hours." },
    { q: "Can I add Everest Base Camp?", a: "Yes, with extra days on the way up. Tell us when you book and we'll adjust the itinerary." },
    { q: "When is the best time to go?", a: "Late September to November and April to May. Autumn has the steadiest skies but very cold nights at high camp. Spring is warmer, with more cloud and wind. We don't climb in winter or the monsoon." },
  ],
  mera: [
    { q: "Do I need climbing experience?", a: "Mera is a long glacier climb rather than a steep one, but it's very high and very cold. You should have trekked above 4,500 m before. Your guide teaches crampons, ice axe and the fixed line at Khare." },
    { q: "What's summit day like?", a: "You leave high camp (about 5,780 m) in the dark and walk up the glacier in crampons, with a short fixed-line section near the top. Then you come all the way down to Khare. Expect 10 to 12 hours." },
    { q: "How do we get there?", a: "You fly to Lukla like the other Everest treks, then walk through Paiya and Panggom into the Hinku valley, a slower way in that helps you adjust. You come back over the Zatrwa La to Lukla." },
    { q: "When is the best time to go?", a: "Late September to November and April to May. Autumn has clear skies and very cold nights at high camp. Spring is a little warmer but windier. Winter is extremely cold, and we don't climb in the monsoon." },
  ],
  namche: [
    { q: "Is this a good first trek?", a: "Yes. The days are short, the highest night is Namche (3,440 m), and you don't need any trekking experience. You should be comfortable walking 5 to 7 hours, much of it on steep stone steps." },
    { q: "Will I see Everest?", a: "On a clear day, yes: from the climb into Namche and from the Syangboche ridge on day 3. Cloud often hides it, especially in the afternoon." },
    { q: "Do we visit Tengboche?", a: "No. Tengboche is a long day beyond Namche and doesn't fit into five days. [Ama Dablam Base Camp](/treks/ama-dablam-base-camp) and [Everest Base Camp](/treks/everest-base-camp) both stay there." },
    { q: "When is the best time to go?", a: "You can go in any month, but October and November and March to May have the clearest views and the most reliable flights. Winter evenings are cold, and the monsoon (June to August) often delays flights to Lukla." },
  ],
  amadablam: [
    { q: "How fit do I need to be?", a: "Fit enough to walk 5 to 7 hours on most days. You don't need climbing skills, and you never sleep higher than Pangboche (3,930 m)." },
    { q: "Do we climb Ama Dablam?", a: "No. You walk to the climbers' base camp at about 4,600 m and back in a day. Climbing Ama Dablam itself is a technical expedition." },
    { q: "Can I add Chhukung or Everest Base Camp?", a: "Yes, with extra days. Tell us when you book and we'll adjust the itinerary." },
    { q: "When is the best time to go?", a: "October and November have the sharpest views of Ama Dablam. March to May is warmer, with rhododendrons in flower below Tengboche. In both seasons climbing teams are camped at base camp." },
  ],
  renjola: [
    { q: "How fit do I need to be?", a: "Fit enough for 5 to 8 hours a day, with one long pass day above 5,300 m. Some trekking at altitude before helps, but you don't need climbing skills." },
    { q: "How hard is the pass?", a: "It's a long, steady climb on a clear path, about 7 to 8 hours from Lungden over the top to Gokyo. In snow or ice you'll wear the microspikes we lend you." },
    { q: "Will I see Everest?", a: "Yes, from the top of Renjo La on day 8 and from Gokyo Ri on day 9." },
    { q: "When is the best time to go?", a: "October and November are the most reliable for the pass, with settled weather and little snow. March to May is also good, though snow can linger early in spring. We don't recommend the monsoon or midwinter." },
  ],
  chola: [
    { q: "How fit do I need to be?", a: "You should have trekked at altitude before. Expect 5 to 8 hours a day, with one long pass day above 5,400 m." },
    { q: "How hard is Cho La?", a: "Steep and rocky, with a short glacier crossing near the top where you'll wear microspikes. It isn't a climb, but snow or ice can make it harder, and your guide may wait a day for better conditions." },
    { q: "Do we climb Kalapathar?", a: "It isn't in the itinerary, so the pass stays the highest point of the trip. If you'd like to add the sunrise climb from Gorak Shep, ask us when you book." },
    { q: "When is the best time to go?", a: "October is best for the pass, with clear skies and the least snow. May is the spring alternative, though cloud and snow can be heavier. November and winter are colder, with more ice on the pass." },
  ],
  chhukung: [
    { q: "How fit do I need to be?", a: "Fit enough for 5 to 8 hours a day. Summit day is steep and loose near the top, but you don't need ropes, crampons or climbing skills." },
    { q: "What will I see from the top?", a: "Lhotse and Nuptse close up, Ama Dablam, Makalu on the horizon, and Island Peak and the Imja glacier below you." },
    { q: "Can I combine it with Everest Base Camp?", a: "Yes, with extra days. Tell us when you book and we'll adjust the itinerary." },
    { q: "When is the best time to go?", a: "October and November and March to May have the clearest mornings for the view. Nights at Chhukung are very cold in late autumn, and in spring the cloud builds earlier in the day." },
  ],
  jiri: [
    { q: "How fit do I need to be?", a: "It's a long trek with lots of up and down: several days climb and drop 800 to 1,500 m. You should be a strong walker with time to spare, but you don't need altitude experience." },
    { q: "Why start from Jiri instead of flying to Lukla?", a: "Nine days through the middle hills build your fitness and help you adjust before Namche, and many people sleep better higher up than on a fly-in trek. The first week is also much quieter." },
    { q: "How do we get to Jiri?", a: "By road from Kathmandu, about 8 to 9 hours. The road can be slow after rain, so we leave time at the start. You fly home from Lukla at the end." },
    { q: "When is the best time to go?", a: "October and November have the clearest skies and dry trails in the hills. March to May brings warm days and rhododendrons on the Solu ridges. The monsoon makes the lower trail muddy, and midwinter snow can close the Lamjura La." },
  ],
};

/** Standard questions for treks a licensed partner agency runs (Tibet, Bhutan): our own gear loans,
 *  meal plan and group rules don't apply, so these only say what holds for every partner trip. */
function partnerFaqs(t: Trek, slug: string, cover: number): Faq[] {
  return [
    {
      q: "Who runs the trip?",
      a: "A licensed local agency, which holds the permits and provides the guide, driver and crew on the ground. We plan the trip with you and coordinate flights, visas and permits with them.",
    },
    {
      q: "What gear do I need to bring?",
      a: `Your own down jacket and sleeping bag (see [Not included](#included) for how warm), plus boots, clothing and a daypack. The [packing list](#packing) has the rest, and you can [download it as a PDF](/treks/${slug}/packing-list).`,
    },
    { q: "Do I need travel insurance?", a: `Yes. Your policy must cover trekking up to ${cover.toLocaleString("en-US")} m and emergency evacuation.` },
    {
      q: "How do I book?",
      a: "Book online or message us with your dates. Before your trip is confirmed, we check the dates, permits and final price with our partner.",
    },
  ];
}

/** The standard questions, filled in from the trek's data. */
function standardFaqs(t: Trek): Faq[] {
  const slug = t.title.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  const gorakShep = t.itinerary.some((d) => /gorak shep/i.test(d.stay + d.title));
  const lukla = /lukla/i.test(t.startPoint + t.endPoint);
  const cover = Math.ceil((t.maxAlt + 1) / 500) * 500;
  if (t.operator === "partner") return partnerFaqs(t, slug, cover);
  const out: Faq[] = [
    {
      q: "What's included for food and water?",
      a: `Three meals and three cups of tea or coffee a day. Drinking water is included ${gorakShep ? "everywhere except Gorak Shep" : "for the whole trek"}. Snacks, other drinks, showers and charging you pay for in cash ([how much to bring](#essentials)).`,
    },
    {
      q: "What gear do I need to bring?",
      a: `We lend you the big items: a heavy-weight down jacket, sleeping bag, duffel bag, trekking poles and microspikes. You bring boots, clothing and a daypack. The [packing list](#packing) has the rest, and you can [download it as a PDF](/treks/${slug}/packing-list).`,
    },
  ];
  if (t.tags.includes("peak"))
    out.push({
      q: "Do I need my own climbing gear?",
      a: `You can bring your own, or rent the set from us for $${CLIMBING_GEAR.pricePerPerson} per person: mountaineering boots, crampons, ice axe, harness, helmet, jumar, descender, carabiners and slings. Choose it under [upgrades](#upgrades) when you book.`,
    });
  if (lukla)
    out.push({
      q: "What if the Lukla flight is delayed?",
      a: "It happens often, so keep at least one spare day in Kathmandu before your flight home. Helicopters can sometimes fly when planes can't, and you can [upgrade to one](#upgrades) for either flight.",
    });
  out.push(
    { q: "Do I need travel insurance?", a: `Yes. Your policy must cover trekking up to ${cover.toLocaleString("en-US")} m and helicopter evacuation.` },
    { q: "How big are the groups? Can we go privately?", a: "Groups are up to 12 people. For a guide to yourselves, choose a [private trek](#upgrades) when you book." },
    { q: "How do I book and pay?", a: "Pick your dates and pay a 50% deposit online, by card or US bank transfer. You pay the rest in cash when you arrive in Kathmandu." }
  );
  return out;
}

export function getFaqs(trekId: string): Faq[] {
  if (TREK_FAQS[trekId]) return TREK_FAQS[trekId];
  const specific = TREK_SPECIFIC_FAQS[trekId];
  const t = ALL_TREKS.find((x) => x.id === trekId);
  return specific && t ? [...specific, ...standardFaqs(t)] : [];
}
