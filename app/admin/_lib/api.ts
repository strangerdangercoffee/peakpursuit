"use client";

import type { DeliveryReport, Position, Response, StaffRole } from "@/lib/ops/types";

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}

/** JSON fetch against /api/admin/*. Throws ApiError with the server's message. */
export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`/api/admin/${path}`, {
    method: init.method ?? (init.body ? "POST" : "GET"),
    headers: init.body ? { "Content-Type": "application/json" } : undefined,
    body: init.body ? JSON.stringify(init.body) : undefined,
    cache: "no-store",
  });
  const json = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) {
    if (res.status === 401) window.dispatchEvent(new Event("pp:signed-out"));
    throw new ApiError(res.status, json.error || `Request failed (${res.status})`);
  }
  return json as T;
}

// ── Formatting ────────────────────────────────────────────────────────────

const d = (s: string) => new Date(`${s}T00:00:00Z`);

export function fmtDate(s: string, opts: { year?: boolean; weekday?: boolean } = {}): string {
  return d(s).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    ...(opts.year ? { year: "numeric" } : {}),
    ...(opts.weekday ? { weekday: "short" } : {}),
    timeZone: "UTC",
  });
}

export function fmtRange(start: string, end: string): string {
  if (start === end) return fmtDate(start, { year: true });
  return `${fmtDate(start, { year: start.slice(0, 4) !== end.slice(0, 4) })} – ${fmtDate(end, { year: true })}`;
}

export const days = (start: string, end: string) => Math.round((d(end).getTime() - d(start).getTime()) / 86_400_000) + 1;

export function fmtWhen(isoTs: string): string {
  return new Date(isoTs).toLocaleString("en-US", { month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
}

export function prettyPhone(digits: string): string {
  return digits.startsWith("977") && digits.length === 13 ? `+977 ${digits.slice(3)}` : `+${digits}`;
}

export const initials = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]!.toUpperCase())
    .join("");

export const POSITION_LABEL: Record<Position, string> = { lead: "Lead guide", guide: "Guide", porter: "Porter" };
export const ROLE_LABEL: Record<StaffRole, string> = { guide: "Guide", porter: "Porter" };
export const RESPONSE_LABEL: Record<Response, string> = { pending: "Awaiting reply", accepted: "Confirmed", declined: "Can't go" };

/** One-line summary of what happened to the WhatsApp messages an action triggered. */
export function describeReport(r: DeliveryReport | undefined, live: boolean): string | null {
  if (!r) return null;
  const total = r.sent + r.simulated + r.failed + r.skipped;
  if (!total) return null;
  const bits: string[] = [];
  if (r.sent) bits.push(`${r.sent} WhatsApp ${r.sent === 1 ? "message" : "messages"} sent`);
  if (r.simulated) bits.push(`${r.simulated} ${r.simulated === 1 ? "message" : "messages"} logged${live ? "" : " (WhatsApp not connected yet)"}`);
  if (r.failed) bits.push(`${r.failed} failed — see Messages`);
  if (r.skipped) bits.push(`${r.skipped} not sent (no WhatsApp opt-in)`);
  return bits.join(" · ");
}

export const today = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());
