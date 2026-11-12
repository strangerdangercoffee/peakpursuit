// WhatsApp message templates sent to guides and porters, written in Nepali.
//
// WhatsApp only lets a business start a conversation with a pre-approved "template".
// These definitions are the single source of truth: the admin portal submits them to
// Meta for approval (Settings → WhatsApp) and the sender fills in their {{n}} slots.
// Each one carries an English gloss so the admin can see what was said.
//
// Changing wording after approval: bump the `_v1` suffix in `name`, resubmit, and wait
// for approval — Meta won't let an approved template's text be swapped silently.

export type TemplateKey = "assigned" | "updated" | "cancelled" | "removed";

export interface TemplateDef {
  key: TemplateKey;
  /** Template name registered with Meta. */
  name: string;
  /** Body in Nepali with positional {{1}}…{{n}} slots. */
  ne: string;
  /** English gloss of the same body (shown to the admin only, never sent). */
  en: string;
  /** What each slot holds (admin reference). */
  slots: string[];
  /** Quick-reply buttons [yes, no] — the guide's tap comes back through the webhook. */
  buttons?: { ne: [string, string]; en: [string, string] };
  /** Sample values Meta requires when reviewing the template. */
  example: string[];
}

export const TEMPLATES: Record<TemplateKey, TemplateDef> = {
  assigned: {
    key: "assigned",
    name: "pp_trek_assigned_v1",
    ne: [
      "नमस्ते {{1}}, Peak Pursuit ले तपाईंलाई नयाँ ट्रेकमा {{2}}को रूपमा खटाएको छ।",
      "",
      "ट्रेक: {{3}}",
      "मिति: {{4}}",
      "समूह: {{5}}",
      "भेट्ने ठाउँ र समय: {{6}}",
      "टोलीका अरू सदस्य: {{7}}",
      "थप जानकारी: {{8}}",
      "",
      "तपाईं यो ट्रेकमा जान सक्नुहुन्छ कि सक्नुहुन्न, कृपया तलको बटन थिचेर जानकारी दिनुहोस्।",
    ].join("\n"),
    en: [
      "Namaste {{1}}, Peak Pursuit has assigned you to a new trek as {{2}}.",
      "",
      "Trek: {{3}}",
      "Dates: {{4}}",
      "Group: {{5}}",
      "Meeting place & time: {{6}}",
      "Rest of the team: {{7}}",
      "More information: {{8}}",
      "",
      "Please tap a button below to let us know whether you can take this trek.",
    ].join("\n"),
    slots: ["Name", "Role on the trek", "Trek", "Dates", "Group", "Meeting place & time", "Rest of the team", "Notes for the team"],
    buttons: { ne: ["म जान सक्छु", "म जान सक्दिनँ"], en: ["I can go", "I can't go"] },
    example: [
      "Pemba",
      "मुख्य गाइड",
      "Everest Base Camp",
      "नोभेम्बर २ – नोभेम्बर १४, २०२६ (१३ दिन)",
      "Sarah Kim — ४ जना",
      "थमेल कार्यालय, बिहान ७ बजे",
      "Dawa Tashi (गाइड, +977 9812345678)",
      "छैन",
    ],
  },

  updated: {
    key: "updated",
    name: "pp_trek_updated_v1",
    ne: [
      "नमस्ते {{1}}, तपाईं खटिनुभएको ट्रेकमा केही परिवर्तन भएको छ।",
      "",
      "ट्रेक: {{2}}",
      "के परिवर्तन भयो: {{3}}",
      "",
      "अहिलेको विवरण:",
      "मिति: {{4}}",
      "भेट्ने ठाउँ र समय: {{5}}",
      "समूह: {{6}}",
      "",
      "यो परिवर्तनपछि पनि तपाईं जान सक्नुहुन्छ कि सक्नुहुन्न, कृपया तलको बटन थिचेर जानकारी दिनुहोस्।",
    ].join("\n"),
    en: [
      "Namaste {{1}}, there has been a change to a trek you are assigned to.",
      "",
      "Trek: {{2}}",
      "What changed: {{3}}",
      "",
      "Current details:",
      "Dates: {{4}}",
      "Meeting place & time: {{5}}",
      "Group: {{6}}",
      "",
      "Please tap a button below to let us know whether you can still take this trek after the change.",
    ].join("\n"),
    slots: ["Name", "Trek", "What changed", "Dates", "Meeting place & time", "Group"],
    buttons: { ne: ["म जान सक्छु", "म जान सक्दिनँ"], en: ["I can go", "I can't go"] },
    example: [
      "Pemba",
      "Everest Base Camp",
      "मिति परिवर्तन भयो (पहिले: नोभेम्बर १ – नोभेम्बर १३, २०२६)",
      "नोभेम्बर २ – नोभेम्बर १४, २०२६ (१३ दिन)",
      "थमेल कार्यालय, बिहान ७ बजे",
      "Sarah Kim — ४ जना",
    ],
  },

  cancelled: {
    key: "cancelled",
    name: "pp_trek_cancelled_v1",
    ne: [
      "नमस्ते {{1}}, तलको ट्रेक रद्द भएको छ।",
      "",
      "ट्रेक: {{2}}",
      "मिति: {{3}}",
      "",
      "यो ट्रेकका लागि तपाईंले अब कुनै तयारी गर्नुपर्दैन। केही प्रश्न भए Peak Pursuit कार्यालयमा सम्पर्क गर्नुहोला। धन्यवाद।",
    ].join("\n"),
    en: [
      "Namaste {{1}}, the trek below has been cancelled.",
      "",
      "Trek: {{2}}",
      "Dates: {{3}}",
      "",
      "You no longer need to prepare for this trek. If you have any questions, please contact the Peak Pursuit office. Thank you.",
    ].join("\n"),
    slots: ["Name", "Trek", "Dates"],
    example: ["Pemba", "Everest Base Camp", "नोभेम्बर २ – नोभेम्बर १४, २०२६"],
  },

  removed: {
    key: "removed",
    name: "pp_trek_unassigned_v1",
    ne: [
      "नमस्ते {{1}}, तलको ट्रेकको टोलीमा अब तपाईं हुनुहुन्न।",
      "",
      "ट्रेक: {{2}}",
      "मिति: {{3}}",
      "",
      "यो ट्रेकका लागि तपाईंले कुनै तयारी गर्नुपर्दैन। केही प्रश्न भए Peak Pursuit कार्यालयमा सम्पर्क गर्नुहोला। धन्यवाद।",
    ].join("\n"),
    en: [
      "Namaste {{1}}, you are no longer on the team for the trek below.",
      "",
      "Trek: {{2}}",
      "Dates: {{3}}",
      "",
      "You don't need to prepare for this trek. If you have any questions, please contact the Peak Pursuit office. Thank you.",
    ].join("\n"),
    slots: ["Name", "Trek", "Dates"],
    example: ["Pemba", "Everest Base Camp", "नोभेम्बर २ – नोभेम्बर १४, २०२६"],
  },
};

/** Fills {{n}} slots. */
export function fill(text: string, params: string[]): string {
  return text.replace(/\{\{(\d+)\}\}/g, (_, n: string) => params[Number(n) - 1] ?? "");
}

/**
 * WhatsApp rejects template parameters containing newlines, tabs or more than four
 * spaces in a row, and empty parameters.
 */
export function cleanParam(v: string, fallback = "—"): string {
  const s = v.replace(/[\r\n\t]+/g, " · ").replace(/ {2,}/g, " ").trim().slice(0, 600);
  return s || fallback;
}

// ── Nepali wording for values ──────────────────────────────────────────────

const NE_DIGITS = "०१२३४५६७८९";
export const neNum = (n: number | string) => String(n).replace(/[0-9]/g, (d) => NE_DIGITS[Number(d)]);

const NE_MONTHS = ["जनवरी", "फेब्रुअरी", "मार्च", "अप्रिल", "मे", "जुन", "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर"];

function parts(isoDate: string) {
  const [y, m, d] = isoDate.split("-").map(Number);
  return { y, m, d };
}

/** Inclusive number of days between two YYYY-MM-DD dates. */
export function dayCount(start: string, end: string): number {
  return Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000) + 1;
}

/** "नोभेम्बर २ – नोभेम्बर १४, २०२६ (१३ दिन)" (Gregorian dates, Nepali words and digits). */
export function neDateRange(start: string, end: string, withDays = true): string {
  const a = parts(start);
  const b = parts(end);
  const day = (p: { m: number; d: number }) => `${NE_MONTHS[p.m - 1]} ${neNum(p.d)}`;
  const n = dayCount(start, end);
  const range =
    start === end
      ? `${day(a)}, ${neNum(a.y)}`
      : a.y === b.y
        ? `${day(a)} – ${day(b)}, ${neNum(b.y)}`
        : `${day(a)}, ${neNum(a.y)} – ${day(b)}, ${neNum(b.y)}`;
  return withDays ? `${range} (${neNum(n)} दिन)` : range;
}

export const NE_POSITION = { lead: "मुख्य गाइड", guide: "गाइड", porter: "भरिया" } as const;
export const EN_POSITION = { lead: "lead guide", guide: "guide", porter: "porter" } as const;

/** "Sarah Kim — ४ जना" */
export function neGroup(clientName: string, size: number): string {
  const people = `${neNum(size)} जना`;
  return clientName.trim() ? `${clientName.trim()} — ${people}` : people;
}

export const NE_NONE = "छैन";
export const NE_TBC = "पछि जानकारी दिइनेछ";
/** The old value in a "was:" line when nothing had been set yet. */
export const NE_WAS_UNSET = "तय भएको थिएन";
export const NE_ONLY_YOU = "तपाईं मात्र";

/** "Dawa Tashi (गाइड, +977 9812345678)" */
export function neTeamMember(name: string, position: keyof typeof NE_POSITION, phone: string): string {
  return `${name} (${NE_POSITION[position]}, ${prettyPhone(phone)})`;
}

/** 9779812345678 → "+977 9812345678"; other countries just get a leading +. */
export function prettyPhone(digits: string): string {
  return digits.startsWith("977") && digits.length === 13 ? `+977 ${digits.slice(3)}` : `+${digits}`;
}

/** Labels for the "what changed" line of the update template. */
export const NE_CHANGE = {
  trek: (before: string) => `ट्रेक परिवर्तन भयो (पहिले: ${before})`,
  dates: (before: string) => `मिति परिवर्तन भयो (पहिले: ${before})`,
  meeting: (before: string) => `भेट्ने ठाउँ वा समय परिवर्तन भयो (पहिले: ${before})`,
  group: (before: string) => `समूह परिवर्तन भयो (पहिले: ${before})`,
  notes: (now: string) => `नयाँ थप जानकारी: ${now}`,
  position: (now: string) => `तपाईंको भूमिका अब: ${now}`,
};
