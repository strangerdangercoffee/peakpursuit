"use client";

import { useEffect, useMemo, useState } from "react";
import type { CatalogueTrek, Departure } from "@/lib/ops/types";
import { api, days, fmtDate, fmtRange, initials, POSITION_LABEL, RESPONSE_LABEL, today } from "../_lib/api";
import { usePortal } from "./context";

type Filter = "upcoming" | "past" | "cancelled";

export default function SchedulePanel() {
  const { version, openDeparture } = usePortal();
  const [filter, setFilter] = useState<Filter>("upcoming");
  const [list, setList] = useState<Departure[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  useEffect(() => {
    let live = true;
    setError(null);
    api<{ departures: Departure[] }>(`departures?filter=${filter}`)
      .then((r) => live && setList(r.departures))
      .catch((e: Error) => live && setError(e.message));
    return () => {
      live = false;
    };
  }, [filter, version]);

  const stats = useMemo(() => {
    const ds = filter === "upcoming" ? (list ?? []) : [];
    return {
      needTeam: ds.filter((d) => d.team.length === 0).length,
      awaiting: ds.reduce((n, d) => n + d.team.filter((m) => m.response === "pending").length, 0),
      declined: ds.reduce((n, d) => n + d.team.filter((m) => m.response === "declined").length, 0),
    };
  }, [list, filter]);

  // Group by month of the start date.
  const groups = useMemo(() => {
    const out: { label: string; items: Departure[] }[] = [];
    for (const d of list ?? []) {
      const label = new Date(`${d.startDate}T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
      const last = out[out.length - 1];
      if (last?.label === label) last.items.push(d);
      else out.push({ label, items: [d] });
    }
    return out;
  }, [list]);

  return (
    <section>
      <div className="panel-head">
        <div>
          <h1 className="panel-title">Scheduled treks</h1>
          <p className="panel-sub">Assign guides. Everyone you assign gets the details on WhatsApp in English, and again whenever something changes.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setCreating(true)}>
          + Schedule a trek
        </button>
      </div>

      <div className="seg" role="tablist">
        {(["upcoming", "past", "cancelled"] as Filter[]).map((f) => (
          <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? "active" : ""} onClick={() => (setList(null), setFilter(f))}>
            {f[0].toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {filter === "upcoming" && list && list.length > 0 && (
        <div className="stat-row">
          <Stat n={stats.needTeam} label={stats.needTeam === 1 ? "trek needs a guide" : "treks need a guide"} tone={stats.needTeam ? "red" : "ok"} />
          <Stat n={stats.awaiting} label="awaiting a reply" tone={stats.awaiting ? "amber" : "ok"} />
          <Stat n={stats.declined} label="can't go — reassign" tone={stats.declined ? "red" : "ok"} />
        </div>
      )}

      {error && <div className="pp-alert pp-alert-error">{error}</div>}
      {!list && !error && <div className="pp-empty">Loading…</div>}
      {list && list.length === 0 && (
        <div className="pp-empty">
          {filter === "upcoming" ? (
            <>
              No upcoming treks yet. Paid website bookings appear here automatically, or{" "}
              <button className="linklike" onClick={() => setCreating(true)}>
                schedule one yourself
              </button>
              .
            </>
          ) : (
            `No ${filter} treks.`
          )}
        </div>
      )}

      {groups.map((g) => (
        <div key={g.label} className="month-group">
          <h2 className="month-label">{g.label}</h2>
          <div className="dep-list">
            {g.items.map((d) => (
              <DepartureRow key={d.id} d={d} onOpen={() => openDeparture(d.id)} />
            ))}
          </div>
        </div>
      ))}

      {creating && <NewDepartureModal onClose={() => setCreating(false)} />}
    </section>
  );
}

function Stat({ n, label, tone }: { n: number; label: string; tone: "ok" | "amber" | "red" }) {
  return (
    <div className={`stat stat-${tone}`}>
      <span className="stat-n">{n}</span> {label}
    </div>
  );
}

function DepartureRow({ d, onOpen }: { d: Departure; onOpen: () => void }) {
  const hasGuide = d.team.length > 0;
  const n = days(d.startDate, d.endDate);
  return (
    <button className={`dep-row${d.status === "cancelled" ? " is-cancelled" : ""}`} onClick={onOpen}>
      <div className="dep-date">
        <span className="dep-date-day">{fmtDate(d.startDate, { weekday: true })}</span>
        <span className="dep-date-len">
          {n} {n === 1 ? "day" : "days"}
        </span>
      </div>
      <div className="dep-main">
        <div className="dep-title">{d.trekTitle}</div>
        <div className="dep-meta">
          {fmtRange(d.startDate, d.endDate)} · {d.clientName ? `${d.clientName}, ` : ""}
          {d.groupSize} {d.groupSize === 1 ? "trekker" : "trekkers"}
        </div>
        <div className="dep-flags">
          {d.status === "cancelled" && <span className="status-badge status-cancelled">Cancelled</span>}
          <span className="status-badge status-pending" title={d.referralCode ? `Referral code ${d.referralCode}` : undefined}>
            {d.clientSource === "partner" ? "Partner client · 10%" : "Our client · 20%"}
            {d.commission.amount != null ? ` · $${d.commission.amount.toLocaleString("en-US")}` : ""}
          </span>
          {d.status === "scheduled" && !hasGuide && <span className="status-badge status-cancelled">Needs a guide</span>}
          {d.depositStatus === "processing" && <span className="status-badge status-pending">Deposit clearing</span>}
          {d.depositStatus === "failed" && <span className="status-badge status-cancelled">Deposit failed</span>}
          {d.source === "booking" && <span className="status-badge status-assigned">Website booking</span>}
        </div>
      </div>
      <div className="dep-team" aria-label="Team">
        {d.team.length === 0 && <span className="dep-team-empty">No team yet</span>}
        {d.team.map((m) => (
          <span key={m.assignmentId} className={`chip chip-${m.response}`} title={`${m.name} · ${POSITION_LABEL[m.position]} · ${RESPONSE_LABEL[m.response]}`}>
            <span className={`avatar avatar-${m.position}`}>{initials(m.name)}</span>
            <span className="chip-name">{m.name.split(" ")[0]}</span>
            <span className="chip-dot" aria-hidden />
          </span>
        ))}
      </div>
    </button>
  );
}

// ── New trek form ─────────────────────────────────────────────────────────

const addDays = (s: string, n: number) => new Date(Date.parse(`${s}T00:00:00Z`) + n * 86_400_000).toISOString().slice(0, 10);

function NewDepartureModal({ onClose }: { onClose: () => void }) {
  const { changed, toast, openDeparture } = usePortal();
  const [treks, setTreks] = useState<CatalogueTrek[]>([]);
  const [trekId, setTrekId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [endTouched, setEndTouched] = useState(false);
  const [clientName, setClientName] = useState("");
  const [groupSize, setGroupSize] = useState(2);
  const [meeting, setMeeting] = useState("");
  const [teamNotes, setTeamNotes] = useState("");
  const [internalNotes, setInternalNotes] = useState("");
  const [clientSource, setClientSource] = useState<"ours" | "partner">("ours");
  const [tripPriceUsd, setTripPriceUsd] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api<{ treks: CatalogueTrek[] }>("catalogue").then((r) => setTreks(r.treks), (e: Error) => setError(e.message));
  }, []);

  const trek = treks.find((t) => t.id === trekId);
  // Suggest the end date from the trek length until the admin edits it.
  useEffect(() => {
    if (!endTouched && trek && startDate) setEndDate(addDays(startDate, trek.days - 1));
  }, [trek, startDate, endTouched]);

  const regions = useMemo(() => {
    const m = new Map<string, CatalogueTrek[]>();
    treks.forEach((t) => m.set(t.region, [...(m.get(t.region) ?? []), t]));
    return [...m.entries()];
  }, [treks]);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const r = await api<{ id: number }>("departures", {
        body: { trekId, startDate, endDate, clientName, groupSize, meeting, teamNotes, internalNotes, clientSource, tripPriceUsd },
      });
      changed();
      toast("Trek scheduled. Now add its guides.");
      onClose();
      openDeparture(r.id);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save.");
      setBusy(false);
    }
  }

  return (
    <Modal title="Schedule a trek" onClose={onClose}>
      <form onSubmit={save} className="pp-form">
        {error && <div className="pp-alert pp-alert-error">{error}</div>}
        <label className="field">
          <span>Trek</span>
          <select className="form-select" value={trekId} onChange={(e) => setTrekId(e.target.value)} required>
            <option value="">Choose a trek…</option>
            {regions.map(([region, ts]) => (
              <optgroup key={region} label={region}>
                {ts.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.title} ({t.days} days)
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </label>
        <div className="field-row">
          <label className="field">
            <span>Start date</span>
            <input type="date" className="form-input" value={startDate} min={today()} onChange={(e) => setStartDate(e.target.value)} required />
          </label>
          <label className="field">
            <span>End date</span>
            <input
              type="date"
              className="form-input"
              value={endDate}
              min={startDate || undefined}
              onChange={(e) => (setEndTouched(true), setEndDate(e.target.value))}
              required
            />
          </label>
        </div>
        <div className="field-row">
          <label className="field">
            <span>Client / group name</span>
            <input className="form-input" value={clientName} onChange={(e) => setClientName(e.target.value)} placeholder="e.g. Sarah Kim" />
          </label>
          <label className="field field-narrow">
            <span>Trekkers</span>
            <input type="number" className="form-input" min={1} max={60} value={groupSize} onChange={(e) => setGroupSize(Number(e.target.value))} required />
          </label>
        </div>
        <div className="field">
          <span>Who found this client?</span>
          <div className="seg seg-sm">
            <button type="button" className={clientSource === "ours" ? "active" : ""} onClick={() => setClientSource("ours")}>
              We found them · 20%
            </button>
            <button type="button" className={clientSource === "partner" ? "active" : ""} onClick={() => setClientSource("partner")}>
              Partner&apos;s client · 10%
            </button>
          </div>
          <small>Our commission is 20% on clients we find and 10% on clients the Nepali partner brings.</small>
        </div>
        <label className="field">
          <span>Trip price (USD, total)</span>
          <input type="number" className="form-input" min={0} step={1} value={tripPriceUsd} onChange={(e) => setTripPriceUsd(e.target.value)} placeholder="Optional — can be added later" />
        </label>
        <label className="field">
          <span>Meeting place & time</span>
          <input className="form-input" value={meeting} onChange={(e) => setMeeting(e.target.value)} placeholder="e.g. Thamel office, 7:00 am" />
          <small>Sent to the team as written. Leave blank to say “will be confirmed later”.</small>
        </label>
        <label className="field">
          <span>Notes for the team</span>
          <textarea className="form-textarea" rows={2} value={teamNotes} onChange={(e) => setTeamNotes(e.target.value)} placeholder="Anything the guides should know. Sent on WhatsApp." />
        </label>
        <label className="field">
          <span>Internal notes</span>
          <textarea className="form-textarea" rows={2} value={internalNotes} onChange={(e) => setInternalNotes(e.target.value)} placeholder="Office only — never sent." />
        </label>
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
            {busy ? "Saving…" : "Schedule trek"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="pp-modal" role="dialog" aria-modal="true" aria-label={title} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="pp-modal-box">
        <div className="pp-modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
