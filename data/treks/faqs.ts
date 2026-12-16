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
