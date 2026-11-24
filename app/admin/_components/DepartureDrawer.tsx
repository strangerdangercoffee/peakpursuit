"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { Busy, CatalogueTrek, DeliveryReport, Departure, MessageRow, Position, Response, Staff, TeamMember } from "@/lib/ops/types";
import { api, days, describeReport, fmtRange, initials, POSITION_LABEL, prettyPhone, RESPONSE_LABEL } from "../_lib/api";
import { usePortal } from "./context";
import MessageItem from "./MessageItem";

interface Loaded {
  departure: Departure;
  busy: Busy[];
  messages: MessageRow[];
}

export default function DepartureDrawer({ id, onClose }: { id: number; onClose: () => void }) {
  const { version, changed, toast, live } = usePortal();
  const [data, setData] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notify, setNotify] = useState(true);
  const [picking, setPicking] = useState(false);

  const load = useCallback(() => {
    api<Loaded>(`departures/${id}`).then(
      (r) => (setData(r), setError(null)),
      (e: Error) => setError(e.message),
    );
  }, [id]);

  useEffect(load, [load, version]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  /** Runs a change, shows what happened on WhatsApp, refreshes everything. */
  const act = useCallback(
    async (fn: () => Promise<{ report?: DeliveryReport } | void>, done: string) => {
      try {
        const r = (await fn()) || {};
        const sent = describeReport(r.report, live);
        const r2 = r.report;
        toast(sent ? `${done} ${sent}.` : done, r2 && (r2.failed || r2.skipped) ? "warn" : "ok");
        changed();
        return true;
      } catch (err) {
        toast(err instanceof Error ? err.message : "Something went wrong.", "error");
        return false;
      }
    },
    [changed, toast, live],
  );

  const d = data?.departure;
  const cancelled = d?.status === "cancelled";

  return (
    <div className="drawer-wrap" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <aside className="drawer" role="dialog" aria-modal="true" aria-label={d?.trekTitle ?? "Trek"}>
        <div className="drawer-head">
          <div>
            <div className="drawer-kicker">Trek #{id}</div>
            <h2>{d?.trekTitle ?? "Loading…"}</h2>
            {d && (
              <div className="drawer-sub">
                {fmtRange(d.startDate, d.endDate)} · {days(d.startDate, d.endDate)} days · {d.clientName ? `${d.clientName}, ` : ""}
                {d.groupSize} {d.groupSize === 1 ? "trekker" : "trekkers"}
                {cancelled && <span className="status-badge status-cancelled">Cancelled</span>}
              </div>
            )}
          </div>
          <button className="icon-btn" aria-label="Close" onClick={onClose}>
            ×
          </button>
        </div>

        {error && <div className="pp-alert pp-alert-error">{error}</div>}

        {d && (
          <div className="drawer-body">
            <label className="notify-toggle">
              <input type="checkbox" checked={notify} onChange={(e) => setNotify(e.target.checked)} />
              <span>
                <strong>Message the team on WhatsApp</strong> when I make changes here
                {!live && <em> — WhatsApp isn&apos;t connected yet, so messages are only logged</em>}
              </span>
            </label>

            {/* ── Team ── */}
            <section className="drawer-section">
              <div className="section-head">
                <h3>Team</h3>
                {!cancelled && (
                  <button className="btn btn-primary btn-sm" onClick={() => setPicking((p) => !p)}>
                    {picking ? "Close" : "+ Add guides"}
                  </button>
                )}
              </div>

              {picking && !cancelled && (
                <StaffPicker
                  departure={d}
                  busy={data.busy}
                  notify={notify}
                  onAssign={async (ids) => {
                    const ok = await act(() => api(`departures/${id}/team`, { body: { staffIds: ids, notify } }), `Assigned ${ids.length}.`);
                    if (ok) setPicking(false);
                  }}
                />
              )}

              {d.team.length === 0 && !picking && (
                <div className="pp-empty pp-empty-sm">{cancelled ? "Nobody was assigned." : "Nobody assigned yet. The first guide you add becomes the lead guide."}</div>
              )}
              <ul className="team-list">
                {d.team.map((m) => (
                  <TeamRow key={m.assignmentId} m={m} departure={d} busy={data.busy} notify={notify} act={act} />
                ))}
              </ul>
            </section>

            {/* ── Details ── */}
            <section className="drawer-section">
              <h3>Trek details</h3>
              <DetailsForm key={d.updatedAt} d={d} notify={notify} act={act} />
            </section>

            {/* ── Messages ── */}
            <section className="drawer-section">
              <h3>WhatsApp history</h3>
              {data.messages.length === 0 ? (
                <div className="pp-empty pp-empty-sm">No messages yet.</div>
              ) : (
                <div className="msg-list">
                  {data.messages.map((m) => (
                    <MessageItem key={m.id} m={m} />
                  ))}
                </div>
              )}
            </section>

            {/* ── Cancel / restore ── */}
            <section className="drawer-section drawer-danger">
              <StatusControl d={d} notify={notify} act={act} />
            </section>
          </div>
        )}
      </aside>
    </div>
  );
}

type Act = (fn: () => Promise<{ report?: DeliveryReport } | void>, done: string) => Promise<boolean>;

// ── One team member ───────────────────────────────────────────────────────

function TeamRow({ m, departure, busy, notify, act }: { m: TeamMember; departure: Departure; busy: Busy[]; notify: boolean; act: Act }) {
  const [confirmRemove, setConfirmRemove] = useState(false);
  const clash = busy.filter((b) => b.staffId === m.staffId);
  const cancelled = departure.status === "cancelled";
  const base = `departures/${departure.id}/team/${m.assignmentId}`;
  const positions: Position[] = ["lead", "guide"];

  return (
    <li className="team-row">
      <span className={`avatar avatar-lg avatar-${m.position}`}>{initials(m.name)}</span>
      <div className="team-info">
        <div className="team-name">{m.name}</div>
        <div className="team-meta">
          <a href={`https://wa.me/${m.phone}`} target="_blank" rel="noreferrer">
            {prettyPhone(m.phone)}
          </a>
          {clash.map((b) => (
            <span key={b.departureId} className="clash">
              Also on {b.trekTitle} ({fmtRange(b.startDate, b.endDate)})
            </span>
          ))}
        </div>
      </div>
      <div className="team-controls">
        <select
          className="mini-select"
          aria-label={`Role for ${m.name}`}
          value={m.position}
          disabled={cancelled}
          onChange={(e) => act(() => api(base, { method: "PATCH", body: { position: e.target.value, notify } }), `${m.name} is now ${POSITION_LABEL[e.target.value as Position].toLowerCase()}.`)}
        >
          {positions.map((p) => (
            <option key={p} value={p}>
              {POSITION_LABEL[p as Position]}
            </option>
          ))}
        </select>
        <select
          className={`mini-select response response-${m.response}`}
          aria-label={`Reply from ${m.name}`}
          title="Updated automatically when they tap a button on WhatsApp. Change it by hand if they replied another way."
          value={m.response}
          onChange={(e) => act(() => api(base, { method: "PATCH", body: { response: e.target.value } }), `Marked ${m.name}: ${RESPONSE_LABEL[e.target.value as Response].toLowerCase()}.`)}
        >
          {(Object.keys(RESPONSE_LABEL) as Response[]).map((r) => (
            <option key={r} value={r}>
              {RESPONSE_LABEL[r]}
            </option>
          ))}
        </select>
        {confirmRemove ? (
          <span className="confirm-inline">
            <button
              className="btn btn-danger btn-xs"
              onClick={() => act(() => api(`${base}${notify ? "" : "?notify=0"}`, { method: "DELETE" }), `Took ${m.name} off this trek.`)}
            >
              Remove{notify && !cancelled ? " & notify" : ""}
            </button>
            <button className="btn btn-ghost btn-xs" onClick={() => setConfirmRemove(false)}>
              Keep
            </button>
          </span>
        ) : (
          <button className="icon-btn icon-btn-sm" aria-label={`Remove ${m.name}`} title="Take off this trek" onClick={() => setConfirmRemove(true)}>
            ×
          </button>
        )}
      </div>
    </li>
  );
}

// ── Picker for adding people ──────────────────────────────────────────────

function StaffPicker({ departure, busy, notify, onAssign }: { departure: Departure; busy: Busy[]; notify: boolean; onAssign: (ids: number[]) => Promise<void> }) {
  const { version } = usePortal();
  const [staff, setStaff] = useState<Staff[] | null>(null);
  const [picked, setPicked] = useState<Set<number>>(new Set());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<{ staff: Staff[] }>("staff").then((r) => setStaff(r.staff));
  }, [version]);

  const onTeam = new Set(departure.team.map((m) => m.staffId));
  const available = (staff ?? []).filter((s) => s.active && !onTeam.has(s.id));
  const groups: [string, Staff[]][] = [
    ["Guides", available],
  ];

  const toggle = (id: number) =>
    setPicked((p) => {
      const n = new Set(p);
      if (n.has(id)) n.delete(id);
      else n.add(id);
      return n;
    });

  if (!staff) return <div className="picker">Loading team…</div>;
  if (!staff.length) {
    return (
      <div className="picker">
        <div className="pp-empty pp-empty-sm">
          Nobody on the team list yet. Add your guides under{" "}
          <a href="#team" className="linklike">
            Guides
          </a>{" "}
          first.
        </div>
      </div>
    );
  }

  return (
    <div className="picker">
      {groups.map(([label, list]) => (
        <div key={label} className="picker-group">
          <div className="picker-label">{label}</div>
          {list.length === 0 && <div className="picker-none">Everyone is already on this trek.</div>}
          {list.map((s) => {
            const clash = busy.filter((b) => b.staffId === s.id);
            return (
              <label key={s.id} className={`picker-item${clash.length ? " has-clash" : ""}`}>
                <input type="checkbox" checked={picked.has(s.id)} onChange={() => toggle(s.id)} />
                <span className={`avatar avatar-guide`}>{initials(s.name)}</span>
                <span className="picker-text">
                  <span className="picker-name">{s.name}</span>
                  {clash.length ? (
                    clash.map((b) => (
                      <span key={b.departureId} className="clash">
                        Busy: {b.trekTitle}, {fmtRange(b.startDate, b.endDate)}
                      </span>
                    ))
                  ) : (
                    <span className="picker-free">Free on these dates</span>
                  )}
                  {!s.whatsappOptIn && <span className="clash">No WhatsApp opt-in — won&apos;t be messaged</span>}
                </span>
              </label>
            );
          })}
        </div>
      ))}
      <div className="picker-actions">
        <button
          className="btn btn-primary btn-sm"
          disabled={!picked.size || saving}
          onClick={async () => {
            setSaving(true);
            await onAssign([...picked]);
            setSaving(false);
          }}
        >
          {saving ? "Assigning…" : `Assign ${picked.size || ""}${notify ? " & send WhatsApp" : ""}`}
        </button>
      </div>
    </div>
  );
}

/** "Commission 20%: $540 on $2,700" for the details form. */
function commissionLine(source: "ours" | "partner", price: string, fallbackBase: number | null): string {
  const rate = source === "ours" ? 0.2 : 0.1;
  const typed = price.trim() === "" ? NaN : Number(price);
  const base = Number.isFinite(typed) ? typed : fallbackBase;
  const pct = `${rate * 100}%`;
  if (base == null) return `Commission ${pct} — add a trip price to see the amount.`;
  const usd = (n: number) => `$${Math.round(n).toLocaleString("en-US")}`;
  return `Commission ${pct}: ${usd(base * rate)} on ${usd(base)}${Number.isFinite(typed) ? "" : " (estimated from the published price)"}.`;
}

// ── Editable details ──────────────────────────────────────────────────────

function DetailsForm({ d, notify, act }: { d: Departure; notify: boolean; act: Act }) {
  const [treks, setTreks] = useState<CatalogueTrek[]>([]);
  const initial = useMemo(
    () => ({
      trekId: d.trekId,
      startDate: d.startDate,
      endDate: d.endDate,
      clientName: d.clientName,
      groupSize: d.groupSize,
      meeting: d.meeting,
      teamNotes: d.teamNotes,
      internalNotes: d.internalNotes,
      contactEmail: d.contactEmail,
      contactPhone: d.contactPhone,
      clientSource: d.clientSource,
      tripPriceUsd: d.tripPriceUsd == null ? "" : String(d.tripPriceUsd),
    }),
    [d],
  );
  const [f, setF] = useState(initial);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api<{ treks: CatalogueTrek[] }>("catalogue").then((r) => setTreks(r.treks));
  }, []);

  const dirty = (Object.keys(initial) as (keyof typeof initial)[]).filter((k) => f[k] !== initial[k]);
  const teamFacing = dirty.filter((k) => !["internalNotes", "contactEmail", "contactPhone", "clientSource", "tripPriceUsd"].includes(k));
  const set = <K extends keyof typeof f>(k: K, v: (typeof f)[K]) => setF((x) => ({ ...x, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const body: Record<string, unknown> = { notify };
    dirty.forEach((k) => (body[k] = f[k]));
    // Moving the start without touching the end keeps the trip length.
    if (dirty.includes("startDate") && !dirty.includes("endDate")) delete body.endDate;
    if (dirty.includes("trekId") && !dirty.includes("endDate")) delete body.endDate;
    await act(() => api(`departures/${d.id}`, { method: "PATCH", body }), "Saved.");
    setSaving(false);
  }

  const known = treks.some((t) => t.id === f.trekId);
  return (
    <form className="pp-form" onSubmit={save}>
      <label className="field">
        <span>Trek</span>
        <select className="form-select" value={f.trekId} onChange={(e) => set("trekId", e.target.value)}>
          {!known && <option value={f.trekId}>{d.trekTitle}</option>}
          {treks.map((t) => (
            <option key={t.id} value={t.id}>
              {t.title} — {t.region} ({t.days} days)
            </option>
          ))}
        </select>
      </label>
      <div className="field-row">
        <label className="field">
          <span>Start date</span>
          <input type="date" className="form-input" value={f.startDate} onChange={(e) => set("startDate", e.target.value)} required />
        </label>
        <label className="field">
          <span>End date</span>
          <input type="date" className="form-input" value={f.endDate} min={f.startDate} onChange={(e) => set("endDate", e.target.value)} required />
        </label>
      </div>
      {dirty.includes("startDate") && !dirty.includes("endDate") && <small className="hint">The end date moves with the start date to keep the same trip length.</small>}
      <div className="field-row">
        <label className="field">
          <span>Client / group name</span>
          <input className="form-input" value={f.clientName} onChange={(e) => set("clientName", e.target.value)} />
        </label>
        <label className="field field-narrow">
          <span>Trekkers</span>
          <input type="number" className="form-input" min={1} max={60} value={f.groupSize} onChange={(e) => set("groupSize", Number(e.target.value))} />
        </label>
      </div>
      <label className="field">
        <span>Meeting place & time</span>
        <input className="form-input" value={f.meeting} onChange={(e) => set("meeting", e.target.value)} placeholder="e.g. Thamel office, 7:00 am" />
      </label>
      <label className="field">
        <span>Notes for the team</span>
        <textarea className="form-textarea" rows={2} value={f.teamNotes} onChange={(e) => set("teamNotes", e.target.value)} placeholder="Sent on WhatsApp." />
      </label>
      <div className="field">
        <span>Who found this client?</span>
        <div className="seg seg-sm">
          <button type="button" className={f.clientSource === "ours" ? "active" : ""} onClick={() => set("clientSource", "ours")}>
            We found them · 20%
          </button>
          <button type="button" className={f.clientSource === "partner" ? "active" : ""} onClick={() => set("clientSource", "partner")}>
            Partner&apos;s client · 10%
          </button>
        </div>
      </div>
      <label className="field">
        <span>Trip price (USD, total)</span>
        <input type="number" className="form-input" min={0} step={1} value={f.tripPriceUsd} onChange={(e) => set("tripPriceUsd", e.target.value)} placeholder="Leave blank to use the published price × group size" />
        <small>{commissionLine(f.clientSource, f.tripPriceUsd, d.commission.base)}</small>
      </label>
      <details className="field-more" open={Boolean(d.internalNotes || d.contactEmail)}>
        <summary>Client contact & internal notes (office only)</summary>
        <div className="field-row">
          <label className="field">
            <span>Client email</span>
            <input type="email" className="form-input" value={f.contactEmail} onChange={(e) => set("contactEmail", e.target.value)} />
          </label>
          <label className="field">
            <span>Client phone</span>
            <input className="form-input" value={f.contactPhone} onChange={(e) => set("contactPhone", e.target.value)} />
          </label>
        </div>
        <label className="field">
          <span>Internal notes</span>
          <textarea className="form-textarea" rows={3} value={f.internalNotes} onChange={(e) => set("internalNotes", e.target.value)} />
        </label>
      </details>
      {d.source === "booking" && (
        <p className="hint">
          Website booking{d.depositStatus ? ` · deposit ${d.depositStatus === "processing" ? "clearing (bank payment)" : d.depositStatus}` : ""}.
        </p>
      )}
      <div className="form-actions">
        {dirty.length > 0 && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => setF(initial)}>
            Discard
          </button>
        )}
        <button type="submit" className="btn btn-dark btn-sm" disabled={!dirty.length || saving}>
          {saving ? "Saving…" : notify && teamFacing.length && d.team.length && d.status === "scheduled" ? `Save & update ${d.team.length} on WhatsApp` : "Save changes"}
        </button>
      </div>
    </form>
  );
}

// ── Cancel / restore ──────────────────────────────────────────────────────

function StatusControl({ d, notify, act }: { d: Departure; notify: boolean; act: Act }) {
  const [confirming, setConfirming] = useState(false);
  const n = d.team.length;
  if (d.status === "cancelled") {
    return (
      <div className="danger-row">
        <div>
          <strong>This trek is cancelled.</strong>
          <p>Restoring it puts it back on the schedule{n && notify ? ` and sends the ${n} people still listed their assignment again` : ""}.</p>
        </div>
        <button className="btn btn-dark btn-sm" onClick={() => act(() => api(`departures/${d.id}/status`, { body: { status: "scheduled", notify } }), "Trek restored.")}>
          Restore trek
        </button>
      </div>
    );
  }
  return (
    <div className="danger-row">
      <div>
        <strong>Cancel this trek</strong>
        <p>{n ? (notify ? `All ${n} people on the team get a cancellation message.` : "The team won't be messaged (WhatsApp toggle is off).") : "Nobody is assigned, so nobody will be messaged."}</p>
      </div>
      {confirming ? (
        <span className="confirm-inline">
          <button
            className="btn btn-danger btn-sm"
            onClick={() => act(() => api(`departures/${d.id}/status`, { body: { status: "cancelled", notify } }), "Trek cancelled.").then(() => setConfirming(false))}
          >
            Yes, cancel trek
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => setConfirming(false)}>
            No
          </button>
        </span>
      ) : (
        <button className="btn btn-outline-danger btn-sm" onClick={() => setConfirming(true)}>
          Cancel trek…
        </button>
      )}
    </div>
  );
}
