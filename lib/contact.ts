// Public contact details, shared across the site.
export const WHATSAPP_NUMBER = "+977 985-1173143";
export const WHATSAPP_URL = "https://wa.me/9779851173143";
/** WhatsApp link that opens with a message already typed. */
export const whatsappWith = (text: string) => `${WHATSAPP_URL}?text=${encodeURIComponent(text)}`;
/** Peak Pursuit Nepal on Google Maps. The live rating comes from lib/googleReviews.ts;
 *  GOOGLE_RATING is only the fallback (5.0 from 6 reviews, checked 14 Dec 2026). */
export const GOOGLE_REVIEWS_URL = "https://maps.app.goo.gl/dfzBJfyBSNv1RbGs7";
export const GOOGLE_RATING = { score: "5.0", count: 6 };
/** Peak Pursuit on Tripadvisor. Null until the listing exists; the footer icon only shows once it's set. */
export const TRIPADVISOR_URL: string | null = null;
