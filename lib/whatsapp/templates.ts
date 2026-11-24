// WhatsApp message templates sent to the guides, written in English.
//
// WhatsApp only lets a business start a conversation with a pre-approved "template".
// These definitions are the single source of truth: the admin portal submits them to
// Meta for approval (Settings → WhatsApp) and the sender fills in their {{n}} slots.
//
// Changing wording after approval: bump the `_v2` suffix in `name`, resubmit, and wait
// for approval — Meta won't let an approved template's text be swapped silently.

export type TemplateKey = "assigned" | "updated" | "cancelled" | "removed";

export interface TemplateDef {
  key: TemplateKey;
  /** Template name registered with Meta. */
  name: string;
  /** Body in English with positional {{1}}…{{n}} slots. */
  body: string;
  /** What each slot holds (admin reference). */
  slots: string[];
  /** Quick-reply buttons [yes, no] — the guide's tap comes back through the webhook. */
  buttons?: [string, string];
  /** Sample values Meta requires when reviewing the template. */
  example: string[];
}

export const TEMPLATES: Record<TemplateKey, TemplateDef> = {
  assigned: {
    key: "assigned",
    name: "pp_trek_assigned_v2",
    body: [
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
    buttons: ["I can go", "I can't go"],
    example: [
      "Pemba",
      "lead guide",
      "Everest Base Camp",
      "Nov 2 – Nov 14, 2026 (13 days)",
      "Sarah Kim — 4 people",
      "Thamel office, 7am",
      "Dawa Tashi (guide, +977 9812345678)",
      "none",
    ],
  },

  updated: {
    key: "updated",
    name: "pp_trek_updated_v2",
    body: [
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
    buttons: ["I can go", "I can't go"],
    example: [
      "Pemba",
      "Everest Base Camp",
      "Dates changed (was: Nov 1 – Nov 13, 2026)",
      "Nov 2 – Nov 14, 2026 (13 days)",
      "Thamel office, 7am",
      "Sarah Kim — 4 people",
    ],
  },

  cancelled: {
    key: "cancelled",
    name: "pp_trek_cancelled_v2",
    body: [
      "Namaste {{1}}, the trek below has been cancelled.",
      "",
      "Trek: {{2}}",
      "Dates: {{3}}",
      "",
      "You no longer need to prepare for this trek. If you have any questions, please contact the Peak Pursuit office. Thank you.",
    ].join("\n"),
    slots: ["Name", "Trek", "Dates"],
    example: ["Pemba", "Everest Base Camp", "Nov 2 – Nov 14, 2026"],
  },

  removed: {
    key: "removed",
    name: "pp_trek_unassigned_v2",
    body: [
      "Namaste {{1}}, you are no longer on the team for the trek below.",
      "",
      "Trek: {{2}}",
      "Dates: {{3}}",
      "",
      "You don't need to prepare for this trek. If you have any questions, please contact the Peak Pursuit office. Thank you.",
    ].join("\n"),
    slots: ["Name", "Trek", "Dates"],
    example: ["Pemba", "Everest Base Camp", "Nov 2 – Nov 14, 2026"],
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

// ── Wording for values ─────────────────────────────────────────────────────

/** Inclusive number of days between two YYYY-MM-DD dates. */
export function dayCount(start: string, end: string): number {
  return Math.round((Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86_400_000) + 1;
}

/** "Nov 2 – Nov 14, 2026 (13 days)" */
export function dateRange(start: string, end: string, withDays = true): string {
  const fmt = (s: string, withYear: boolean) =>
    new Date(`${s}T00:00:00Z`).toLocaleDateString("en-US", { month: "short", day: "numeric", ...(withYear ? { year: "numeric" } : {}), timeZone: "UTC" });
  const n = dayCount(start, end);
  const range = start === end ? fmt(start, true) : `${fmt(start, start.slice(0, 4) !== end.slice(0, 4))} – ${fmt(end, true)}`;
  return withDays ? `${range} (${n} ${n === 1 ? "day" : "days"})` : range;
}

export const POSITION_WORD = { lead: "lead guide", guide: "guide" } as const;

/** "Sarah Kim — 4 people" */
export function groupLabel(clientName: string, size: number): string {
  return `${clientName.trim() ? `${clientName.trim()} — ` : ""}${size} ${size === 1 ? "person" : "people"}`;
}

export const NONE = "none";
export const TBC = "to be confirmed";
export const WAS_UNSET = "not yet set";
export const ONLY_YOU = "just you";

/** "Dawa Tashi (guide, +977 9812345678)" */
export function teamMemberLabel(name: string, position: keyof typeof POSITION_WORD, phone: string): string {
  return `${name} (${POSITION_WORD[position]}, ${prettyPhone(phone)})`;
}

/** 9779812345678 → "+977 9812345678"; other countries just get a leading +. */
export function prettyPhone(digits: string): string {
  return digits.startsWith("977") && digits.length === 13 ? `+977 ${digits.slice(3)}` : `+${digits}`;
}

/** Labels for the "what changed" line of the update template. */
export const CHANGE = {
  trek: (before: string) => `Trek changed (was: ${before})`,
  dates: (before: string) => `Dates changed (was: ${before})`,
  meeting: (before: string) => `Meeting place or time changed (was: ${before})`,
  group: (before: string) => `Group changed (was: ${before})`,
  notes: (now: string) => `New notes: ${now}`,
  position: (now: string) => `Your role is now: ${now}`,
};
