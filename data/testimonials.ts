// The site shows Peak Pursuit's reviews live from Google (see lib/googleReviews.ts).
// The excerpts below (supplied 14 Dec 2026) are only a fallback for when the Google key isn't
// set or Google can't be reached. Each keeps the reviewer's exact words; "…" marks a trim.

/** Whose review is always shown large on the homepage: live from Google when Google returns it,
 *  otherwise FEATURED_TESTIMONIAL below. Must match their Google display name exactly. */
export const FEATURED_REVIEWER = "Jonah Eisen";

export interface Testimonial {
  name: string;
  /** Short line under the name, e.g. "Trekking guide". Only facts the reviewer stated. */
  note?: string;
  quote: string;
}

export const FEATURED_TESTIMONIAL: Testimonial = {
  name: "Jonah Eisen",
  quote:
    "Raj is the best guide I have ever had! … Our group always felt so safe and cared for, having never been to Nepal or the Himalaya before. He has a great sense of humor and is one of the most perceptive people I have ever met.",
};

export const TESTIMONIALS: Testimonial[] = [
  {
    name: "Jackson Woody",
    note: "Trekking guide",
    quote:
      "Raj did not rest until he made sure my group and I had everything we needed not only to succeed in our trek, but to have an unforgettable experience as well.",
  },
  {
    name: "Keanna Labrecque",
    quote: "His passion for the mountains, knowledge of the local culture, and genuine care for the people around him really stand out.",
  },
  {
    name: "Robert Egal",
    note: "Trekking guide",
    quote: "As a guide myself, Raj is the standard that we all try to achieve!",
  },
];
