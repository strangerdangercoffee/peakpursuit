import { FEATURED_REVIEWER, FEATURED_TESTIMONIAL, TESTIMONIALS } from "@/data/testimonials";
import { GOOGLE_RATING, GOOGLE_REVIEWS_URL } from "@/lib/contact";

/**
 * Peak Pursuit's Google rating and reviews, fetched from the Google Places API (New) and
 * refreshed automatically once a week. Nothing to update by hand.
 *
 * Setup (see .env.example):
 *   GOOGLE_MAPS_API_KEY  a server-side key with "Places API (New)" enabled.
 *   GOOGLE_PLACE_ID      optional. Without it the place is looked up by name once a month
 *                        and its ID is printed in the server log, so you can pin it.
 *
 * Without a key (or if Google is unreachable) the site falls back to the rating and quotes
 * saved in data/testimonials.ts and lib/contact.ts, so the page never breaks.
 *
 * Google's display rules for these reviews (developers.google.com/maps/documentation/places/web-service/policies):
 * show each reviewer's photo, name and profile link next to their review, link to the review
 * on Google Maps, credit "Google Maps", and say how the reviews are ordered.
 */

/** How often to ask Google again, in seconds. Once a week is ~4–5 calls a month, far inside the free tier. */
const REFRESH_SECONDS = 60 * 60 * 24 * 7;
const PLACE_QUERY = process.env.GOOGLE_PLACE_QUERY || "Peak Pursuit Trekking Kathmandu";

export interface Review {
  name: string;
  /** Reviewer's Google profile. */
  profileUrl?: string;
  photoUrl?: string;
  rating: number;
  text: string;
  /** e.g. "3 months ago". */
  when?: string;
  /** This review on Google Maps. */
  reviewUrl?: string;
  /** Google translated the review into English. */
  translated?: boolean;
}

export interface Reviews {
  fromGoogle: boolean;
  /** One decimal, e.g. "5.0". */
  score: string;
  count: number;
  /** The place on Google Maps, where all reviews can be read. */
  mapsUrl: string;
  /** The review to show large. */
  featured?: Review;
  /** The others, in Google's order. */
  rest: Review[];
}

interface PlaceResponse {
  id?: string;
  rating?: number;
  userRatingCount?: number;
  googleMapsUri?: string;
  reviews?: {
    rating?: number;
    relativePublishTimeDescription?: string;
    googleMapsUri?: string;
    text?: { text?: string; languageCode?: string };
    originalText?: { text?: string; languageCode?: string };
    authorAttribution?: { displayName?: string; uri?: string; photoUri?: string };
  }[];
}

const fallback = (): Reviews => ({
  fromGoogle: false,
  score: GOOGLE_RATING.score,
  count: GOOGLE_RATING.count,
  mapsUrl: GOOGLE_REVIEWS_URL,
  featured: { name: FEATURED_TESTIMONIAL.name, rating: 5, text: FEATURED_TESTIMONIAL.quote },
  rest: TESTIMONIALS.map((t) => ({ name: t.name, rating: 5, text: t.quote })),
});

async function findPlaceId(key: string): Promise<string | undefined> {
  // Text Search asking for IDs only, which Google doesn't charge for.
  const res = await fetch("https://places.googleapis.com/v1/places:searchText", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": key,
      "X-Goog-FieldMask": "places.id,places.displayName",
    },
    body: JSON.stringify({ textQuery: PLACE_QUERY, pageSize: 1 }),
    next: { revalidate: REFRESH_SECONDS * 4 },
  });
  if (!res.ok) throw new Error(`Place search failed: ${res.status} ${await res.text()}`);
  const data = (await res.json()) as { places?: { id: string; displayName?: { text?: string } }[] };
  const hit = data.places?.[0];
  if (hit) console.info(`[google reviews] Found "${hit.displayName?.text}" (place ID ${hit.id}). Set GOOGLE_PLACE_ID=${hit.id} to pin it.`);
  return hit?.id;
}

/**
 * On Cloudflare Workers there is no Next.js data cache, so `next.revalidate` does nothing. Instead the
 * finished result is kept in the Workers Cache API (per data centre) for a week. Elsewhere (next dev)
 * `caches.default` doesn't exist and every call goes straight to Google.
 */
type WorkersCache = { match(r: Request): Promise<Response | undefined>; put(r: Request, res: Response): Promise<void> };
const workersCache = (): WorkersCache | null => (globalThis as unknown as { caches?: { default?: WorkersCache } }).caches?.default ?? null;
const CACHE_KEY = "https://reviews.cache.internal/google";

export async function getReviews(): Promise<Reviews> {
  const cache = workersCache();
  const cacheKey = new Request(CACHE_KEY);
  if (cache) {
    const hit = await cache.match(cacheKey).catch(() => undefined);
    if (hit) return (await hit.json()) as Reviews;
  }
  const reviews = await loadReviews();
  if (cache) {
    // A week for real Google data; five minutes for the fallback so a bad key or outage is retried soon.
    const ttl = reviews.fromGoogle ? REFRESH_SECONDS : 300;
    await cache
      .put(cacheKey, new Response(JSON.stringify(reviews), { headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${ttl}` } }))
      .catch(() => {});
  }
  return reviews;
}

async function loadReviews(): Promise<Reviews> {
  const key = process.env.GOOGLE_MAPS_API_KEY;
  if (!key) return fallback();
  try {
    const placeId = process.env.GOOGLE_PLACE_ID || (await findPlaceId(key));
    if (!placeId) throw new Error(`No Google place found for "${PLACE_QUERY}"`);
    const res = await fetch(`https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=en`, {
      headers: {
        "X-Goog-Api-Key": key,
        "X-Goog-FieldMask": "id,rating,userRatingCount,googleMapsUri,reviews",
      },
      next: { revalidate: REFRESH_SECONDS },
    });
    if (!res.ok) throw new Error(`Place details failed: ${res.status} ${await res.text()}`);
    const p = (await res.json()) as PlaceResponse;
    if (p.rating == null || !p.userRatingCount) throw new Error("Google returned no rating");

    const reviews: Review[] = (p.reviews ?? [])
      .filter((r) => r.text?.text?.trim())
      .map((r) => ({
        name: r.authorAttribution?.displayName || "Google user",
        profileUrl: r.authorAttribution?.uri,
        photoUrl: r.authorAttribution?.photoUri,
        rating: r.rating ?? 5,
        text: r.text!.text!.trim(),
        when: r.relativePublishTimeDescription,
        reviewUrl: r.googleMapsUri,
        translated: !!r.originalText?.languageCode && r.originalText.languageCode !== r.text?.languageCode,
      }));

    const mapsUrl = p.googleMapsUri || GOOGLE_REVIEWS_URL;
    // Always feature the reviewer chosen in data/testimonials.ts (Jonah). Google only sends its
    // 5 "most relevant" reviews, so if his isn't among them this week, show his saved excerpt
    // instead, linked to the listing on Google Maps.
    const featured: Review =
      reviews.find((r) => r.name === FEATURED_REVIEWER) ??
      { name: FEATURED_TESTIMONIAL.name, rating: 5, text: FEATURED_TESTIMONIAL.quote, reviewUrl: mapsUrl };

    return {
      fromGoogle: true,
      score: p.rating.toFixed(1),
      count: p.userRatingCount,
      mapsUrl,
      featured,
      rest: reviews.filter((r) => r !== featured),
    };
  } catch (err) {
    console.warn("[google reviews] Using saved reviews instead:", err instanceof Error ? err.message : err);
    return fallback();
  }
}
