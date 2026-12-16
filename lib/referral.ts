// Partner referral codes. A booking made with a valid code is the Nepali partner's own
// client (we earn 10%); a booking without one is a client we found (we earn 20%).
//
// Codes come from PARTNER_REFERRAL_CODES (comma-separated, e.g. "SHERPA-RETURNING,TEAMNP").
// The partner shares either the code, or the link  <site>/book?ref=CODE  which pre-fills it.

/** Upper-cases and strips anything that isn't a letter, digit or dash. */
export const normalizeCode = (v: unknown): string =>
  typeof v === "string" ? v.trim().toUpperCase().replace(/[^A-Z0-9-]/g, "").slice(0, 40) : "";

export function partnerCodes(): string[] {
  return (process.env.PARTNER_REFERRAL_CODES ?? "")
    .split(",")
    .map(normalizeCode)
    .filter(Boolean);
}

/** Returns the canonical code if it is a valid partner code, otherwise null. */
export function matchPartnerCode(input: unknown): string | null {
  const code = normalizeCode(input);
  return code && partnerCodes().includes(code) ? code : null;
}
