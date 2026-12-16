// Trek-specific FAQs shown on each trek's page (and as FAQPage structured data).
// Answers may contain [link text](href) links; they render as links on the page and as
// plain text in structured data.
// DRAFT: written from the trek data and docs/brand/trip-details.md. Raj to check before launch.
// Company-wide questions (cancellation, insurance details, visas, tipping) belong on a
// separate FAQ page, linked from here.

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
      a: "Yes. The Cho La pass joins Gokyo to the base camp trail. Our [Cho La Pass & EBC](/treks?trek=chola) trek does both, and [Three High Passes](/treks/three-high-passes) adds Renjo La and Kongma La too.",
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

export const getFaqs = (trekId: string): Faq[] => TREK_FAQS[trekId] ?? [];
