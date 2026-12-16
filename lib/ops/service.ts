// Server-only operations logic: scheduled treks ("departures"), the guides
// assigned to them, and the WhatsApp messages that keep the team informed.
//
// Rule of thumb: every change is written first (validate, then write: D1 has no rollback),
// then the WhatsApp messages it implies are sent (an "outbox"), so a slow or failed send never
// leaves the schedule half-updated. Each message is logged with its outcome and can be retried.
import { db, iso, type Queryable } from "@/lib/db";
import { getTrek } from "@/lib/treks";
import { matchPartnerCode } from "@/lib/referral";
import { sendTemplate } from "@/lib/whatsapp/client";
import {
  CHANGE,
  NONE,
  ONLY_YOU,
  POSITION_WORD,
  TBC,
  TEMPLATES,
  WAS_UNSET,
  cleanParam,
  dateRange,
  dayCount,
  fill,
  groupLabel,
  teamMemberLabel,
  type TemplateKey,
} from "@/lib/whatsapp/templates";
import type {
  Busy,
  ClientSource,
  Commission,
  DeliveryReport,
  Departure,
  DepartureStatus,
  Payout,
  PayoutState,
  PayoutTotals,
  MessageRow,
  MessageStatus,
  Position,
  Response,
  Staff,
  StaffRole,
  TeamMember,
} from "./types";

export class HttpError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
const bad = (msg: string) => new HttpError(400, msg);
const notFound = (what: string) => new HttpError(404, `${what} not found`);

/** Today's date in Nepal (YYYY-MM-DD) — treks are scheduled on Nepal dates. */
export const todayNepal = () => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kathmandu" }).format(new Date());

const addDays = (date: string, n: number) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

const isDate = (v: unknown): v is string => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !Number.isNaN(Date.parse(v));
const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

// ── Row mapping ───────────────────────────────────────────────────────────

type Row = Record<string, unknown>;

const DEP_COLS = `d.id, d.trek_id, d.trek_title, d.start_date, d.end_date, d.client_name, d.group_size, d.meeting,
  d.team_notes, d.internal_notes, d.contact_email, d.contact_phone, d.status, d.source, d.client_source, d.referral_code, d.trip_price_usd, d.deposit_status,
  d.created_at, d.updated_at`;

/** Commission rates: 20% on clients we find, 10% on clients the Nepali partner brings. */
export const COMMISSION_RATE: Record<ClientSource, number> = { ours: 0.2, partner: 0.1 };

function commissionFor(trekId: string, groupSize: number, source: ClientSource, tripPrice: number | null): Commission {
  const rate = COMMISSION_RATE[source] ?? COMMISSION_RATE.ours;
  const published = getTrek(trekId)?.price;
  const estimated = tripPrice == null && typeof published === "number";
  const base = tripPrice ?? (estimated ? published! * groupSize : null);
  return { rate, base, estimated, amount: base == null ? null : Math.round(base * rate) };
}

function mapDeparture(r: Row, team: TeamMember[] = []): Departure {
  return {
    id: Number(r.id),
    trekId: String(r.trek_id),
    trekTitle: String(r.trek_title),
    startDate: String(r.start_date),
    endDate: String(r.end_date),
    clientName: String(r.client_name),
    groupSize: Number(r.group_size),
    meeting: String(r.meeting),
    teamNotes: String(r.team_notes),
    internalNotes: String(r.internal_notes),
    contactEmail: String(r.contact_email),
    contactPhone: String(r.contact_phone),
    status: r.status as DepartureStatus,
    source: r.source as Departure["source"],
    clientSource: r.client_source as ClientSource,
    referralCode: (r.referral_code as string | null) ?? null,
    tripPriceUsd: r.trip_price_usd == null ? null : Number(r.trip_price_usd),
    commission: commissionFor(String(r.trek_id), Number(r.group_size), r.client_source as ClientSource, r.trip_price_usd == null ? null : Number(r.trip_price_usd)),
    depositStatus: (r.deposit_status as Departure["depositStatus"]) ?? null,
    createdAt: iso(r.created_at)!,
    updatedAt: iso(r.updated_at)!,
    team,
  };
}

const TEAM_SQL = `SELECT a.id AS assignment_id, a.departure_id, a.position, a.response, a.response_at,
    s.id AS staff_id, s.name, s.role, s.phone, s.whatsapp_opt_in
  FROM assignments a JOIN staff s ON s.id = a.staff_id
  WHERE a.active AND a.departure_id = ANY($1::int[])
  ORDER BY CASE a.position WHEN 'lead' THEN 0 ELSE 1 END, s.name`;

function mapMember(r: Row): TeamMember {
  return {
    assignmentId: Number(r.assignment_id),
    staffId: Number(r.staff_id),
    name: String(r.name),
    role: r.role as StaffRole,
    phone: String(r.phone),
    position: r.position as Position,
    response: r.response as Response,
    responseAt: iso(r.response_at),
  };
}

async function teamsFor(q: Queryable, ids: number[]): Promise<Map<number, TeamMember[]>> {
  const out = new Map<number, TeamMember[]>();
  if (!ids.length) return out;
  for (const r of await q.query(TEAM_SQL, [ids])) {
    const id = Number(r.departure_id);
    out.set(id, [...(out.get(id) ?? []), mapMember(r)]);
  }
  return out;
}

async function loadDeparture(q: Queryable, id: number, lock = false): Promise<Departure> {
  const [r] = await q.query(`SELECT ${DEP_COLS} FROM departures d WHERE d.id = $1${lock ? " FOR UPDATE" : ""}`, [id]);
  if (!r) throw notFound("Trek");
  return mapDeparture(r, (await teamsFor(q, [id])).get(id) ?? []);
}

// ── Phone numbers ─────────────────────────────────────────────────────────

/**
 * Accepts "+977 981-234-5678", "009779812345678" or a bare Nepali mobile
 * "9812345678" and returns digits with country code: "9779812345678".
 */
export function normalizePhone(input: string): string {
  let s = input.replace(/[\s\-().]/g, "");
  if (s.startsWith("+")) s = s.slice(1);
  else if (s.startsWith("00")) s = s.slice(2);
  else if (/^9[78]\d{8}$/.test(s)) s = `977${s}`; // Nepali mobile without country code
  if (!/^\d{8,15}$/.test(s)) throw bad("Enter a WhatsApp number with its country code, e.g. +977 98XXXXXXXX.");
  return s;
}

// ── Staff (guides) ──────────────────────────────────────────────

export async function listStaff(): Promise<Staff[]> {
  const d = await db();
  const rows = await d.query(`SELECT id, name, role, phone, whatsapp_opt_in, notes, active FROM staff WHERE role = 'guide' ORDER BY active DESC, name`);
  const busy = await d.query(
    `SELECT a.staff_id, d.id, d.trek_title, d.start_date, d.end_date
       FROM assignments a JOIN departures d ON d.id = a.departure_id
      WHERE a.active AND d.status = 'scheduled' AND d.end_date >= $1
      ORDER BY d.start_date`,
    [todayNepal()],
  );
  return rows.map((r) => ({
    id: Number(r.id),
    name: String(r.name),
    role: r.role as StaffRole,
    phone: String(r.phone),
    whatsappOptIn: Boolean(r.whatsapp_opt_in),
    notes: String(r.notes),
    active: Boolean(r.active),
    upcoming: busy
      .filter((b) => Number(b.staff_id) === Number(r.id))
      .map((b) => ({ departureId: Number(b.id), trekTitle: String(b.trek_title), startDate: String(b.start_date), endDate: String(b.end_date) })),
  }));
}

function parseStaff(body: Row, partial: boolean) {
  const out: { name?: string; role?: StaffRole; phone?: string; whatsapp_opt_in?: boolean; notes?: string; active?: boolean } = {};
  if (!partial || body.name !== undefined) {
    out.name = str(body.name, 120);
    if (!out.name) throw bad("Name is required.");
  }
  if (!partial || body.role !== undefined) {
    if (body.role !== "guide") throw bad("Only guides can be added to the team.");
    out.role = body.role;
  }
  if (!partial || body.phone !== undefined) out.phone = normalizePhone(str(body.phone, 40));
  if (body.whatsappOptIn !== undefined) out.whatsapp_opt_in = body.whatsappOptIn === true;
  if (body.notes !== undefined) out.notes = str(body.notes, 1000);
  if (body.active !== undefined) out.active = body.active === true;
  return out;
}

function uniqueViolation(err: unknown): boolean {
  return typeof err === "object" && err !== null && (err as { code?: string }).code === "23505";
}

export async function createStaff(body: Row): Promise<number> {
  const s = parseStaff(body, false);
  try {
    const [r] = await (await db()).query<{ id: number }>(
      `INSERT INTO staff (name, role, phone, whatsapp_opt_in, notes) VALUES ($1, $2, $3, $4, $5) RETURNING id`,
      [s.name, s.role, s.phone, s.whatsapp_opt_in ?? true, s.notes ?? ""],
    );
    return Number(r.id);
  } catch (err) {
    if (uniqueViolation(err)) throw bad("Someone with that WhatsApp number is already on the team.");
    throw err;
  }
}

export async function updateStaff(id: number, body: Row): Promise<void> {
  const s = parseStaff(body, true);
  const entries = Object.entries(s);
  if (!entries.length) return;
  const sets = entries.map(([k], i) => `${k} = $${i + 2}`).join(", ");
  try {
    const rows = await (await db()).query(`UPDATE staff SET ${sets}, updated_at = now() WHERE id = $1 RETURNING id`, [
      id,
      ...entries.map(([, v]) => v),
    ]);
    if (!rows.length) throw notFound("Team member");
  } catch (err) {
    if (uniqueViolation(err)) throw bad("Someone with that WhatsApp number is already on the team.");
    throw err;
  }
}

// ── Departures (scheduled treks) ──────────────────────────────────────────

export type DepartureFilter = "upcoming" | "past" | "cancelled" | "all";

export async function listDepartures(filter: DepartureFilter): Promise<Departure[]> {
  const d = await db();
  const today = todayNepal();
  const where = {
    upcoming: [`d.status = 'scheduled' AND d.end_date >= $1`, "ASC"],
    past: [`d.status = 'scheduled' AND d.end_date < $1`, "DESC"],
    cancelled: [`d.status = 'cancelled' AND $1 = $1`, "DESC"],
    all: [`$1 = $1`, "DESC"],
  }[filter];
  const rows = await d.query(`SELECT ${DEP_COLS} FROM departures d WHERE ${where[0]} ORDER BY d.start_date ${where[1]}, d.id LIMIT 500`, [today]);
  const teams = await teamsFor(d, rows.map((r) => Number(r.id)));
  return rows.map((r) => mapDeparture(r, teams.get(Number(r.id)) ?? []));
}

export async function getDeparture(id: number): Promise<{ departure: Departure; busy: Busy[]; messages: MessageRow[] }> {
  const d = await db();
  const departure = await loadDeparture(d, id);
  const busyRows = await d.query(
    `SELECT a.staff_id, d.id, d.trek_title, d.start_date, d.end_date
       FROM assignments a JOIN departures d ON d.id = a.departure_id
      WHERE a.active AND d.status = 'scheduled' AND d.id <> $1 AND d.start_date <= $3 AND d.end_date >= $2
      ORDER BY d.start_date`,
    [id, departure.startDate, departure.endDate],
  );
  const busy = busyRows.map((r) => ({
    staffId: Number(r.staff_id),
    departureId: Number(r.id),
    trekTitle: String(r.trek_title),
    startDate: String(r.start_date),
    endDate: String(r.end_date),
  }));
  return { departure, busy, messages: await listMessages({ departureId: id, limit: 100 }) };
}

interface DepartureFields {
  trek_id: string;
  trek_title: string;
  start_date: string;
  end_date: string;
  client_name: string;
  group_size: number;
  meeting: string;
  team_notes: string;
  internal_notes: string;
  contact_email: string;
  contact_phone: string;
  client_source: ClientSource;
  trip_price_usd: number | null;
}

/** Validates a create (full) or edit (partial) payload against the current values. */
function parseDeparture(body: Row, current?: Departure): DepartureFields {
  const base: DepartureFields = current
    ? {
        trek_id: current.trekId,
        trek_title: current.trekTitle,
        start_date: current.startDate,
        end_date: current.endDate,
        client_name: current.clientName,
        group_size: current.groupSize,
        meeting: current.meeting,
        team_notes: current.teamNotes,
        internal_notes: current.internalNotes,
        contact_email: current.contactEmail,
        contact_phone: current.contactPhone,
        client_source: current.clientSource,
        trip_price_usd: current.tripPriceUsd,
      }
    : { trek_id: "", trek_title: "", start_date: "", end_date: "", client_name: "", group_size: 1, meeting: "", team_notes: "", internal_notes: "", contact_email: "", contact_phone: "", client_source: "ours", trip_price_usd: null };
  const f = { ...base };

  if (body.trekId !== undefined || !current) {
    const trek = typeof body.trekId === "string" ? getTrek(body.trekId) : null;
    if (!trek) throw bad("Choose a trek from the catalogue.");
    f.trek_id = trek.id;
    f.trek_title = trek.title;
  }
  if (body.startDate !== undefined || !current) {
    if (!isDate(body.startDate)) throw bad("Choose a start date.");
    f.start_date = body.startDate;
  }
  if (body.endDate !== undefined && body.endDate !== "" && body.endDate !== null) {
    if (!isDate(body.endDate)) throw bad("End date is not a valid date.");
    f.end_date = body.endDate;
  } else if (!current || body.startDate !== undefined || body.trekId !== undefined) {
    // No end date given: keep the trip length, or use the catalogue length for a new trek.
    const len = current && body.trekId === undefined ? dayCount(current.startDate, current.endDate) : getTrek(f.trek_id)?.days || 1;
    f.end_date = addDays(f.start_date, Math.max(1, len) - 1);
  }
  if (f.end_date < f.start_date) throw bad("End date can't be before the start date.");
  if (dayCount(f.start_date, f.end_date) > 90) throw bad("A trek can't be longer than 90 days.");

  if (body.groupSize !== undefined) {
    const n = Number(body.groupSize);
    if (!Number.isInteger(n) || n < 1 || n > 60) throw bad("Group size must be between 1 and 60.");
    f.group_size = n;
  }
  if (body.clientName !== undefined) f.client_name = str(body.clientName, 120);
  if (body.meeting !== undefined) f.meeting = str(body.meeting, 300);
  if (body.teamNotes !== undefined) f.team_notes = str(body.teamNotes, 500);
  if (body.internalNotes !== undefined) f.internal_notes = str(body.internalNotes, 2000);
  if (body.contactEmail !== undefined) f.contact_email = str(body.contactEmail, 200);
  if (body.contactPhone !== undefined) f.contact_phone = str(body.contactPhone, 40);
  if (body.clientSource !== undefined) {
    if (body.clientSource !== "ours" && body.clientSource !== "partner") throw bad("Choose who found this client.");
    f.client_source = body.clientSource;
  }
  if (body.tripPriceUsd !== undefined) {
    if (body.tripPriceUsd === null || body.tripPriceUsd === "") f.trip_price_usd = null;
    else {
      const n = Number(body.tripPriceUsd);
      if (!Number.isFinite(n) || n < 0 || n > 10_000_000) throw bad("Trip price must be a positive amount in USD.");
      f.trip_price_usd = Math.round(n);
    }
  }
  return f;
}

const parseIds = (v: unknown): number[] =>
  Array.isArray(v) ? Array.from(new Set(v.map(Number).filter((n) => Number.isInteger(n) && n > 0))) : [];

export async function createDeparture(body: Row, notify: boolean): Promise<{ id: number; report: DeliveryReport }> {
  const f = parseDeparture(body);
  const staffIds = parseIds(body.staffIds);
  const d = await db();
  const { id, outbox } = await d.tx(async (q) => {
    const [r] = await q.query<{ id: number }>(
      `INSERT INTO departures (trek_id, trek_title, start_date, end_date, client_name, group_size, meeting, team_notes,
         internal_notes, contact_email, contact_phone, client_source, trip_price_usd)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13) RETURNING id`,
      [f.trek_id, f.trek_title, f.start_date, f.end_date, f.client_name, f.group_size, f.meeting, f.team_notes, f.internal_notes, f.contact_email, f.contact_phone, f.client_source, f.trip_price_usd],
    );
    const id = Number(r.id);
    try {
      const outbox = staffIds.length ? await assignInTx(q, id, staffIds) : [];
      return { id, outbox };
    } catch (err) {
      // No transaction on D1: undo the insert by hand if the team can't be assigned.
      await q.query(`DELETE FROM departures WHERE id = $1`, [id]);
      throw err;
    }
  });
  return { id, report: await deliver(notify ? outbox : []) };
}

/** Fields guides care about, compared before/after an edit to build the update message. */
function describeChanges(before: Departure, after: DepartureFields): string[] {
  const out: string[] = [];
  if (before.trekId !== after.trek_id) out.push(CHANGE.trek(before.trekTitle));
  if (before.startDate !== after.start_date || before.endDate !== after.end_date) {
    out.push(CHANGE.dates(dateRange(before.startDate, before.endDate, false)));
  }
  if (before.meeting !== after.meeting) out.push(CHANGE.meeting(before.meeting || WAS_UNSET));
  if (before.groupSize !== after.group_size || before.clientName !== after.client_name) {
    out.push(CHANGE.group(groupLabel(before.clientName, before.groupSize)));
  }
  if (before.teamNotes !== after.team_notes) out.push(CHANGE.notes(after.team_notes || NONE));
  return out;
}

export async function updateDeparture(id: number, body: Row, notify: boolean): Promise<{ changed: string[]; report: DeliveryReport }> {
  const d = await db();
  const { outbox, changed } = await d.tx(async (q) => {
    const before = await loadDeparture(q, id, true);
    const f = parseDeparture(body, before);
    await q.query(
      `UPDATE departures SET trek_id = $2, trek_title = $3, start_date = $4, end_date = $5, client_name = $6, group_size = $7,
         meeting = $8, team_notes = $9, internal_notes = $10, contact_email = $11, contact_phone = $12, client_source = $13, trip_price_usd = $14, updated_at = now()
       WHERE id = $1`,
      [id, f.trek_id, f.trek_title, f.start_date, f.end_date, f.client_name, f.group_size, f.meeting, f.team_notes, f.internal_notes, f.contact_email, f.contact_phone, f.client_source, f.trip_price_usd],
    );
    const changes = describeChanges(before, f);
    if (!changes.length || before.status !== "scheduled" || !before.team.length) return { outbox: [] as Outgoing[], changed: changes };
    // The team has to re-confirm after a change that affects them.
    if (notify) await q.query(`UPDATE assignments SET response = 'pending', response_at = NULL WHERE departure_id = $1 AND active`, [id]);
    const after = await loadDeparture(q, id);
    const outbox: Outgoing[] = after.team.map((m) => ({ kind: "updated", departure: after, member: m, changes }));
    return { outbox, changed: changes };
  });
  return { changed, report: await deliver(notify ? outbox : []) };
}

export async function setDepartureStatus(id: number, status: DepartureStatus, notify: boolean): Promise<DeliveryReport> {
  const d = await db();
  const outbox = await d.tx(async (q) => {
    const before = await loadDeparture(q, id, true);
    if (before.status === status) return [];
    await q.query(`UPDATE departures SET status = $2, updated_at = now() WHERE id = $1`, [id, status]);
    if (status === "scheduled") {
      // Reinstated: everyone still on the team is asked to confirm again.
      await q.query(`UPDATE assignments SET response = 'pending', response_at = NULL WHERE departure_id = $1 AND active`, [id]);
    }
    const after = await loadDeparture(q, id);
    return after.team.map<Outgoing>((m) => ({ kind: status === "cancelled" ? "cancelled" : "assigned", departure: after, member: m }));
  });
  return deliver(notify ? outbox : []);
}

// ── Assignments ───────────────────────────────────────────────────────────

async function assignInTx(q: Queryable, departureId: number, staffIds: number[]): Promise<Outgoing[]> {
  const dep = await loadDeparture(q, departureId, true);
  if (dep.status !== "scheduled") throw bad("This trek is cancelled. Restore it before changing the team.");
  const staff = await q.query(`SELECT id, role, active FROM staff WHERE id = ANY($1::int[])`, [staffIds]);
  if (staff.length !== staffIds.length) throw bad("Some of those people aren't on the team list.");
  if (staff.some((s) => !s.active)) throw bad("Inactive team members can't be assigned.");

  const already = new Set(dep.team.map((m) => m.staffId));
  let hasLead = dep.team.some((m) => m.position === "lead");
  const added: number[] = [];
  // The first guide added becomes the lead.
  for (const s of staff) {
    const sid = Number(s.id);
    if (already.has(sid)) continue;
    const position: Position = hasLead ? "guide" : "lead";
    if (position === "lead") hasLead = true;
    await q.query(
      `INSERT INTO assignments (departure_id, staff_id, position) VALUES ($1, $2, $3)
       ON CONFLICT (departure_id, staff_id) DO UPDATE
         SET active = true, removed_at = NULL, response = 'pending', response_at = NULL, position = EXCLUDED.position`,
      [departureId, sid, position],
    );
    added.push(sid);
  }
  if (!added.length) return [];
  await q.query(`UPDATE departures SET updated_at = now() WHERE id = $1`, [departureId]);
  const after = await loadDeparture(q, departureId);
  return after.team.filter((m) => added.includes(m.staffId)).map<Outgoing>((m) => ({ kind: "assigned", departure: after, member: m }));
}

export async function addAssignments(departureId: number, body: Row, notify: boolean): Promise<DeliveryReport> {
  const ids = parseIds(body.staffIds);
  if (!ids.length) throw bad("Pick at least one guide.");
  const outbox = await (await db()).tx((q) => assignInTx(q, departureId, ids));
  return deliver(notify ? outbox : []);
}

async function loadAssignment(q: Queryable, departureId: number, assignmentId: number) {
  const [a] = await q.query(
    `SELECT a.id, a.staff_id, a.position, a.active, s.role FROM assignments a JOIN staff s ON s.id = a.staff_id
      WHERE a.id = $1 AND a.departure_id = $2 FOR UPDATE OF a`,
    [assignmentId, departureId],
  );
  if (!a || !a.active) throw notFound("Assignment");
  return a;
}

export async function setPosition(departureId: number, assignmentId: number, body: Row, notify: boolean): Promise<DeliveryReport> {
  const position = body.position as Position;
  if (!["lead", "guide"].includes(position)) throw bad("Unknown role.");
  const outbox = await (await db()).tx(async (q) => {
    const dep = await loadDeparture(q, departureId, true);
    if (dep.status !== "scheduled") throw bad("This trek is cancelled. Restore it before changing the team.");
    const a = await loadAssignment(q, departureId, assignmentId);
    if (a.position === position) return [];
    const touched = [assignmentId];
    if (position === "lead") {
      const demoted = await q.query<{ id: number }>(
        `UPDATE assignments SET position = 'guide' WHERE departure_id = $1 AND active AND position = 'lead' RETURNING id`,
        [departureId],
      );
      touched.push(...demoted.map((r) => Number(r.id)));
    }
    await q.query(`UPDATE assignments SET position = $2 WHERE id = $1`, [assignmentId, position]);
    const after = await loadDeparture(q, departureId);
    return after.team
      .filter((m) => touched.includes(m.assignmentId))
      .map<Outgoing>((m) => ({
        kind: "updated",
        departure: after,
        member: m,
        changes: [CHANGE.position(POSITION_WORD[m.position])],
      }));
  });
  return deliver(notify ? outbox : []);
}

export async function removeAssignment(departureId: number, assignmentId: number, notify: boolean): Promise<DeliveryReport> {
  const outbox = await (await db()).tx(async (q) => {
    const dep = await loadDeparture(q, departureId, true);
    await loadAssignment(q, departureId, assignmentId);
    const member = dep.team.find((m) => m.assignmentId === assignmentId)!;
    await q.query(`UPDATE assignments SET active = false, removed_at = now() WHERE id = $1`, [assignmentId]);
    await q.query(`UPDATE departures SET updated_at = now() WHERE id = $1`, [departureId]);
    // Nobody needs telling about a trek that is already cancelled.
    return dep.status === "scheduled" ? [{ kind: "removed", departure: dep, member } as Outgoing] : [];
  });
  return deliver(notify ? outbox : []);
}

/** Records a manual response (e.g. the guide phoned the office instead of tapping a button). */
export async function setResponse(departureId: number, assignmentId: number, body: Row): Promise<void> {
  const r = body.response as Response;
  if (!["pending", "accepted", "declined"].includes(r)) throw bad("Unknown response.");
  const rows = await (await db()).query(
    `UPDATE assignments SET response = $3, response_at = CASE WHEN $3 = 'pending' THEN NULL ELSE now() END
      WHERE id = $1 AND departure_id = $2 AND active RETURNING id`,
    [assignmentId, departureId, r],
  );
  if (!rows.length) throw notFound("Assignment");
}

// ── Outgoing WhatsApp messages ────────────────────────────────────────────

interface Outgoing {
  kind: TemplateKey;
  departure: Departure;
  member: TeamMember;
  changes?: string[];
}

/** Template parameters (the same English text is sent and logged). */
function buildParams(o: Outgoing): string[] {
  const { departure: dep, member: m } = o;
  const dates = dateRange(dep.startDate, dep.endDate);
  const meeting = dep.meeting || TBC;
  const group = groupLabel(dep.clientName, dep.groupSize);
  const others = dep.team.filter((t) => t.staffId !== m.staffId);

  let params: string[];
  switch (o.kind) {
    case "assigned":
      params = [
        m.name,
        POSITION_WORD[m.position],
        dep.trekTitle,
        dates,
        group,
        meeting,
        others.length ? others.map((t) => teamMemberLabel(t.name, t.position, t.phone)).join(", ") : ONLY_YOU,
        dep.teamNotes || NONE,
      ];
      break;
    case "updated":
      params = [m.name, dep.trekTitle, (o.changes ?? []).join("; "), dates, meeting, group];
      break;
    case "cancelled":
    case "removed":
      params = [m.name, dep.trekTitle, dateRange(dep.startDate, dep.endDate, false)];
      break;
  }
  return params.map((p) => cleanParam(p));
}

const emptyReport = (): DeliveryReport => ({ sent: 0, simulated: 0, failed: 0, skipped: 0 });

async function deliver(outbox: Outgoing[]): Promise<DeliveryReport> {
  const report = emptyReport();
  if (!outbox.length) return report;
  const d = await db();
  const optIn = new Map(
    (await d.query(`SELECT id, whatsapp_opt_in FROM staff WHERE id = ANY($1::int[])`, [outbox.map((o) => o.member.staffId)])).map((r) => [
      Number(r.id),
      Boolean(r.whatsapp_opt_in),
    ]),
  );
  for (const o of outbox) {
    const t = TEMPLATES[o.kind];
    const params = buildParams(o);
    const [row] = await d.query<{ id: number }>(
      `INSERT INTO messages (direction, staff_id, departure_id, kind, template, params, body, phone, status)
       VALUES ('out', $1, $2, $3, $4, $5::jsonb, $6, $7, 'queued') RETURNING id`,
      [o.member.staffId, o.departure.id, o.kind, t.name, JSON.stringify(params), fill(t.body, params), o.member.phone],
    );
    const status = await attemptSend(Number(row.id), o.kind, o.member.phone, params, optIn.get(o.member.staffId) ?? false);
    report[status === "sent" ? "sent" : status]++;
  }
  return report;
}

/** Sends (or re-sends) a logged message and records the outcome on its row. */
async function attemptSend(
  messageId: number,
  kind: TemplateKey,
  phone: string,
  params: string[],
  optedIn: boolean,
): Promise<"sent" | "simulated" | "failed" | "skipped"> {
  const d = await db();
  const save = (status: MessageStatus, error: string | null, waId: string | null = null) =>
    d.query(`UPDATE messages SET status = $2, error = $3, wa_message_id = COALESCE($4, wa_message_id), updated_at = now() WHERE id = $1`, [
      messageId,
      status,
      error,
      waId,
    ]);
  if (!optedIn) {
    await save("skipped", "Not sent: this person hasn't agreed to WhatsApp messages (tick the box on their team profile).");
    return "skipped";
  }
  const t = TEMPLATES[kind];
  try {
    const res = await sendTemplate({
      to: phone,
      template: t,
      params,
      buttonPayloads: t.buttons ? [`pp:${messageId}:yes`, `pp:${messageId}:no`] : undefined,
    });
    if (res.status === "simulated") {
      await save("simulated", null);
      return "simulated";
    }
    await save("sent", null, res.waMessageId);
    return "sent";
  } catch (err) {
    await save("failed", err instanceof Error ? err.message : String(err));
    return "failed";
  }
}

export async function retryMessage(id: number): Promise<DeliveryReport> {
  const d = await db();
  const [m] = await d.query(
    `SELECT m.id, m.kind, m.params, m.phone, m.status, m.direction, s.whatsapp_opt_in, s.phone AS staff_phone
       FROM messages m LEFT JOIN staff s ON s.id = m.staff_id WHERE m.id = $1`,
    [id],
  );
  if (!m) throw notFound("Message");
  if (m.direction !== "out" || !(String(m.kind) in TEMPLATES)) throw bad("Only outgoing trek messages can be resent.");
  if (!["failed", "simulated", "skipped"].includes(String(m.status))) throw bad("This message was already sent.");
  const params = (typeof m.params === "string" ? JSON.parse(m.params) : m.params) as string[];
  // Use the person's current number in case it was corrected after the failure.
  const phone = String(m.staff_phone ?? m.phone);
  await d.query(`UPDATE messages SET phone = $2, status = 'queued', error = NULL, updated_at = now() WHERE id = $1`, [id, phone]);
  const status = await attemptSend(id, m.kind as TemplateKey, phone, params, Boolean(m.whatsapp_opt_in));
  const report = emptyReport();
  report[status === "sent" ? "sent" : status]++;
  return report;
}

export async function listMessages(opts: { departureId?: number; limit?: number; status?: string } = {}): Promise<MessageRow[]> {
  const where: string[] = [];
  const params: unknown[] = [];
  if (opts.departureId) {
    params.push(opts.departureId);
    where.push(`m.departure_id = $${params.length}`);
  }
  if (opts.status) {
    params.push(opts.status);
    where.push(`m.status = $${params.length}`);
  }
  params.push(Math.min(opts.limit ?? 200, 500));
  const rows = await (await db()).query(
    `SELECT m.*, s.name AS staff_name, d.trek_title, d.start_date
       FROM messages m LEFT JOIN staff s ON s.id = m.staff_id LEFT JOIN departures d ON d.id = m.departure_id
      ${where.length ? `WHERE ${where.join(" AND ")}` : ""}
      ORDER BY m.created_at DESC, m.id DESC LIMIT $${params.length}`,
    params,
  );
  return rows.map((r) => ({
    id: Number(r.id),
    direction: r.direction as MessageRow["direction"],
    staffId: r.staff_id == null ? null : Number(r.staff_id),
    staffName: (r.staff_name as string) ?? null,
    departureId: r.departure_id == null ? null : Number(r.departure_id),
    trekTitle: (r.trek_title as string) ?? null,
    startDate: (r.start_date as string) ?? null,
    kind: String(r.kind),
    template: (r.template as string) ?? null,
    body: String(r.body),
    bodyEn: (r.body_en as string) ?? null,
    phone: (r.phone as string) ?? null,
    status: r.status as MessageStatus,
    error: (r.error as string) ?? null,
    createdAt: iso(r.created_at)!,
    updatedAt: iso(r.updated_at)!,
  }));
}

// ── Incoming WhatsApp events (webhook) ────────────────────────────────────

const STATUS_RANK: Record<string, number> = { queued: 0, simulated: 0, skipped: 0, failed: 0, sent: 1, delivered: 2, read: 3 };

interface WaWebhook {
  entry?: {
    changes?: {
      value?: {
        statuses?: { id: string; status: string; errors?: { code?: number; title?: string; message?: string; error_data?: { details?: string } }[] }[];
        messages?: { id: string; from: string; type: string; text?: { body?: string }; button?: { payload?: string; text?: string } }[];
      };
    }[];
  }[];
}

export async function handleWhatsappWebhook(payload: WaWebhook): Promise<void> {
  const d = await db();
  for (const entry of payload.entry ?? []) {
    for (const change of entry.changes ?? []) {
      const v = change.value ?? {};

      // Delivery receipts for messages we sent.
      for (const s of v.statuses ?? []) {
        if (s.status === "failed") {
          const e = s.errors?.[0];
          const reason = [e?.title || e?.message, e?.error_data?.details, e?.code ? `(code ${e.code})` : ""].filter(Boolean).join(" ");
          await d.query(`UPDATE messages SET status = 'failed', error = $2, updated_at = now() WHERE wa_message_id = $1`, [s.id, reason || "Delivery failed"]);
        } else if (s.status in STATUS_RANK) {
          const ranksBelow = Object.keys(STATUS_RANK).filter((k) => STATUS_RANK[k] < STATUS_RANK[s.status]);
          await d.query(`UPDATE messages SET status = $2, updated_at = now() WHERE wa_message_id = $1 AND status = ANY($3::text[])`, [
            s.id,
            s.status,
            ranksBelow,
          ]);
        }
      }

      // Messages from guides: button taps and free text.
      for (const msg of v.messages ?? []) {
        const [staff] = await d.query(`SELECT id FROM staff WHERE phone = $1`, [msg.from.replace(/\D/g, "")]);
        const staffId = staff ? Number(staff.id) : null;
        let departureId: number | null = null;
        let body = msg.text?.body ?? `[${msg.type}]`;
        let kind = msg.type === "text" ? "text" : msg.type;

        if (msg.type === "button" && msg.button) {
          body = msg.button.text ?? body;
          kind = "reply";
          const m = /^pp:(\d+):(yes|no)$/.exec(msg.button.payload ?? "");
          if (m && staffId) {
            const [orig] = await d.query(`SELECT departure_id, kind FROM messages WHERE id = $1 AND staff_id = $2 AND direction = 'out'`, [Number(m[1]), staffId]);
            if (orig?.departure_id != null) {
              departureId = Number(orig.departure_id);
              if (orig.kind === "assigned" || orig.kind === "updated") {
                await d.query(
                  `UPDATE assignments SET response = $3, response_at = now()
                    WHERE departure_id = $1 AND staff_id = $2 AND active`,
                  [departureId, staffId, m[2] === "yes" ? "accepted" : "declined"],
                );
              }
            }
          }
        }

        await d.query(
          `INSERT INTO messages (direction, staff_id, departure_id, kind, body, phone, status, wa_message_id)
           VALUES ('in', $1, $2, $3, $4, $5, 'received', $6) ON CONFLICT (wa_message_id) DO NOTHING`,
          [staffId, departureId, kind, body.slice(0, 4000), msg.from, msg.id],
        );
      }
    }
  }
}

// ── Website bookings (Stripe webhook) ─────────────────────────────────────

export async function recordBooking(b: {
  sessionId: string;
  trekId: string;
  trekTitle: string;
  startDate: string;
  groupSize: number;
  clientName: string;
  email: string;
  phone: string;
  notes: string;
  /** Partner referral code used at checkout, if any (re-checked here). */
  referralCode?: string;
  /** What the client paid online, in cents. */
  depositCents?: number;
  deposit: "paid" | "processing" | "failed";
}): Promise<void> {
  const d = await db();
  if (b.deposit === "failed") {
    await d.query(`UPDATE departures SET deposit_status = 'failed', updated_at = now() WHERE stripe_session_id = $1`, [b.sessionId]);
    return;
  }
  const referral = matchPartnerCode(b.referralCode);
  const trek = getTrek(b.trekId);
  if (!isDate(b.startDate)) throw new Error(`Booking ${b.sessionId} has no valid start date`);
  const end = addDays(b.startDate, Math.max(1, trek?.days ?? 1) - 1);
  await d.query(
    `INSERT INTO departures (trek_id, trek_title, start_date, end_date, client_name, group_size, contact_email, contact_phone,
       internal_notes, source, stripe_session_id, deposit_status, client_source, referral_code, deposit_cents)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, 'booking', $10, $11, $12, $13, $14)
     ON CONFLICT (stripe_session_id) DO UPDATE SET
       deposit_status = CASE WHEN departures.deposit_status = 'paid' THEN 'paid' ELSE EXCLUDED.deposit_status END,
       updated_at = now()`,
    [
      trek?.id ?? b.trekId,
      trek?.title ?? b.trekTitle,
      b.startDate,
      end,
      b.clientName,
      Math.min(60, Math.max(1, b.groupSize || 1)),
      b.email,
      b.phone,
      b.notes ? `Client's special requests: ${b.notes}` : "",
      b.sessionId,
      b.deposit,
      referral ? "partner" : "ours",
      referral,
      b.depositCents && b.depositCents > 0 ? Math.round(b.depositCents) : null,
    ],
  );
}

// ── Partner payouts ───────────────────────────────────────────────────────
//
// We collect the online deposit; the partner collects the balance on arrival. So per booking:
//   net = deposit collected − commission on the full trip price   (20% ours / 10% partner's)
// A payout becomes "due" once the trek has started (so a cancelled or refunded deposit is
// never wired out early), is approved by a person (which freezes the figures), then marked
// sent with the bank's wire reference. Nothing here moves money: it is bank-agnostic.

const PAYOUT_SELECT = `SELECT d.id, d.trek_id, d.trek_title, d.start_date, d.client_name, d.group_size, d.status, d.client_source,
    d.referral_code, d.trip_price_usd, d.deposit_cents, d.payout_status, d.payout_commission_cents, d.payout_net_cents,
    d.payout_reference, d.payout_approved_at, d.payout_sent_at
  FROM departures d WHERE d.deposit_status = 'paid' AND d.deposit_cents > 0`;

function mapPayout(r: Row): Payout {
  const source = r.client_source as ClientSource;
  const deposit = Number(r.deposit_cents);
  const c = commissionFor(String(r.trek_id), Number(r.group_size), source, r.trip_price_usd == null ? null : Number(r.trip_price_usd));
  const frozen = r.payout_status !== "open" && r.payout_net_cents != null;
  const commissionCents = frozen ? Number(r.payout_commission_cents) : c.base == null ? null : Math.round(c.base * c.rate * 100);
  const netCents = frozen ? Number(r.payout_net_cents) : commissionCents == null ? null : deposit - commissionCents;
  let state: PayoutState;
  if (r.status === "cancelled") state = "cancelled";
  else if (r.payout_status === "sent") state = "sent";
  else if (r.payout_status === "approved") state = "approved";
  else if (netCents == null) state = "needs_price";
  else if (String(r.start_date) > todayNepal()) state = "upcoming";
  else state = "due";
  return {
    departureId: Number(r.id),
    trekTitle: String(r.trek_title),
    clientName: String(r.client_name),
    groupSize: Number(r.group_size),
    startDate: String(r.start_date),
    clientSource: source,
    referralCode: (r.referral_code as string | null) ?? null,
    depositCents: deposit,
    commissionRate: c.rate,
    commissionCents,
    netCents,
    state,
    reference: String(r.payout_reference),
    approvedAt: iso(r.payout_approved_at),
    sentAt: iso(r.payout_sent_at),
  };
}

export async function listPayouts(): Promise<{ payouts: Payout[]; totals: PayoutTotals }> {
  const rows = await (await db()).query(`${PAYOUT_SELECT} ORDER BY d.start_date DESC, d.id DESC LIMIT 1000`);
  const payouts = rows.map(mapPayout);
  const totals: PayoutTotals = { dueCents: 0, approvedCents: 0, owedToUsCents: 0 };
  for (const p of payouts) {
    if (p.netCents == null || (p.state !== "due" && p.state !== "approved")) continue;
    if (p.netCents < 0) totals.owedToUsCents += -p.netCents;
    else if (p.state === "due") totals.dueCents += p.netCents;
    else totals.approvedCents += p.netCents;
  }
  return { payouts, totals };
}

export async function updatePayout(departureId: number, body: Row): Promise<void> {
  const action = body.action;
  await (await db()).tx(async (q) => {
    const [r] = await q.query(`${PAYOUT_SELECT} AND d.id = $1 FOR UPDATE OF d`, [departureId]);
    if (!r) throw notFound("Payout");
    const p = mapPayout(r);
    if (action === "approve") {
      if (p.state === "needs_price") throw bad("Add the trip price on the trek first, so the commission can be worked out.");
      if (p.state === "upcoming") throw bad("This trek hasn't started yet. Payouts open on the start date.");
      if (p.state !== "due") throw bad("This payout can't be approved right now.");
      await q.query(
        `UPDATE departures SET payout_status = 'approved', payout_commission_cents = $2, payout_net_cents = $3, payout_approved_at = now() WHERE id = $1`,
        [departureId, p.commissionCents, p.netCents],
      );
    } else if (action === "reopen") {
      if (p.state !== "approved") throw bad("Only an approved payout that hasn't been sent can be reopened.");
      await q.query(
        `UPDATE departures SET payout_status = 'open', payout_commission_cents = NULL, payout_net_cents = NULL, payout_approved_at = NULL WHERE id = $1`,
        [departureId],
      );
    } else if (action === "sent") {
      if (p.state !== "approved") throw bad("Approve the payout before marking it sent.");
      await q.query(`UPDATE departures SET payout_status = 'sent', payout_reference = $2, payout_sent_at = now() WHERE id = $1`, [
        departureId,
        str(body.reference, 120),
      ]);
    } else {
      throw bad("Unknown action.");
    }
  });
}

const csvCell = (v: string | number) => {
  const s = String(v);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

/** CSV of approved, unsent payouts the partner is owed: the list to wire from whichever bank you use. */
export async function payoutsCsv(): Promise<string> {
  const { payouts } = await listPayouts();
  const usd = (cents: number) => (cents / 100).toFixed(2);
  const rows = payouts.filter((p) => p.state === "approved" && (p.netCents ?? 0) > 0);
  const head = ["Booking ID", "Trek", "Client", "Start date", "Deposit collected (USD)", "Commission rate", "Commission (USD)", "Amount to wire (USD)", "Wire reference"];
  const lines = [head, ...rows.map((p) => [p.departureId, p.trekTitle, p.clientName, p.startDate, usd(p.depositCents), `${p.commissionRate * 100}%`, usd(p.commissionCents ?? 0), usd(p.netCents ?? 0), ""])];
  const total = rows.reduce((n, p) => n + (p.netCents ?? 0), 0);
  lines.push(["", "", "", "", "", "", "TOTAL", usd(total), ""]);
  return lines.map((l) => l.map(csvCell).join(",")).join("\n") + "\n";
}
