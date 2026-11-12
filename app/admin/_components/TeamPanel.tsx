"use client";

import { useEffect, useState } from "react";
import type { Staff, StaffRole } from "@/lib/ops/types";
import { api, fmtRange, initials, prettyPhone, ROLE_LABEL } from "../_lib/api";
import { usePortal } from "./context";
import { Modal } from "./SchedulePanel";

type Filter = "all" | StaffRole | "inactive";

export default function TeamPanel() {
  const { version, openDeparture } = usePortal();
  const [staff, setStaff] = useState<Staff[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");
  const [editing, setEditing] = useState<Staff | "new" | null>(null);

  useEffect(() => {
    api<{ staff: Staff[] }>("staff").then(
      (r) => setStaff(r.staff),
      (e: Error) => setError(e.message),
    );
  }, [version]);

  const shown = (staff ?? []).filter((s) => (filter === "inactive" ? !s.active : s.active && (filter === "all" || s.role === filter)));
  const count = (f: Filter) => (staff ?? []).filter((s) => (f === "inactive" ? !s.active : s.active && (f === "all" || s.role === f))).length;

  return (
    <section>
      <div className="panel-head">
        <div>
          <h1 className="panel-title">Guides &amp; porters</h1>
          <p className="panel-sub">Everyone who can be assigned to a trek. Their WhatsApp number is where trek messages go.</p>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setEditing("new")}>
          + Add person
        </button>
      </div>

      <div className="seg" role="tablist">
        {(
          [
            ["all", "Everyone"],
            ["guide", "Guides"],
            ["porter", "Porters"],
            ["inactive", "Inactive"],
          ] as [Filter, string][]
        ).map(([f, label]) => (
          <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
            {label} <span className="seg-count">{count(f)}</span>
          </button>
        ))}
      </div>

      {error && <div className="pp-alert pp-alert-error">{error}</div>}
      {!staff && !error && <div className="pp-empty">Loading…</div>}
      {staff && shown.length === 0 && (
        <div className="pp-empty">
          {staff.length === 0 ? (
            <>
              Nobody here yet.{" "}
              <button className="linklike" onClick={() => setEditing("new")}>
                Add your first guide
              </button>
              .
            </>
          ) : (
            "Nobody in this list."
          )}
        </div>
      )}

      <div className="staff-grid">
        {shown.map((s) => (
          <article key={s.id} className="staff-card">
            <div className="staff-top">
              <span className={`avatar avatar-lg avatar-${s.role === "porter" ? "porter" : "guide"}`}>{initials(s.name)}</span>
              <div className="staff-id">
                <div className="staff-name">{s.name}</div>
                <div className="staff-role">{ROLE_LABEL[s.role]}</div>
              </div>
              <button className="action-btn" onClick={() => setEditing(s)}>
                Edit
              </button>
            </div>
            <div className="staff-phone">
              <a href={`https://wa.me/${s.phone}`} target="_blank" rel="noreferrer">
                {prettyPhone(s.phone)}
              </a>
              {!s.whatsappOptIn && <span className="clash">No WhatsApp opt-in — won&apos;t be messaged</span>}
            </div>
            {s.notes && <p className="staff-notes">{s.notes}</p>}
            <div className="staff-upcoming">
              {s.upcoming.length === 0 ? (
                <span className="picker-free">No upcoming treks</span>
              ) : (
                s.upcoming.map((u) => (
                  <button key={u.departureId} className="upcoming-pill" onClick={() => openDeparture(u.departureId)}>
                    {u.trekTitle} · {fmtRange(u.startDate, u.endDate)}
                  </button>
                ))
              )}
            </div>
          </article>
        ))}
      </div>

      {editing && <StaffForm staff={editing === "new" ? null : editing} onClose={() => setEditing(null)} />}
    </section>
  );
}

function StaffForm({ staff, onClose }: { staff: Staff | null; onClose: () => void }) {
  const { changed, toast } = usePortal();
  const [name, setName] = useState(staff?.name ?? "");
  const [role, setRole] = useState<StaffRole>(staff?.role ?? "guide");
  const [phone, setPhone] = useState(staff ? `+${staff.phone}` : "+977 ");
  const [optIn, setOptIn] = useState(staff?.whatsappOptIn ?? true);
  const [notes, setNotes] = useState(staff?.notes ?? "");
  const [active, setActive] = useState(staff?.active ?? true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = { name, role, phone, whatsappOptIn: optIn, notes, active };
    try {
      if (staff) await api(`staff/${staff.id}`, { method: "PATCH", body });
      else await api("staff", { body });
      changed();
      toast(staff ? "Saved." : `${name} added.`);
      onClose();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn't save.");
      setBusy(false);
    }
  }

  return (
    <Modal title={staff ? `Edit ${staff.name}` : "Add a guide or porter"} onClose={onClose}>
      <form className="pp-form" onSubmit={save}>
        {error && <div className="pp-alert pp-alert-error">{error}</div>}
        <label className="field">
          <span>Name</span>
          <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} required autoFocus placeholder="e.g. Pemba Sherpa" />
          <small>Used in their WhatsApp messages (“नमस्ते Pemba Sherpa, …”).</small>
        </label>
        <div className="field">
          <span>Role</span>
          <div className="seg seg-sm">
            {(["guide", "porter"] as StaffRole[]).map((r) => (
              <button type="button" key={r} className={role === r ? "active" : ""} onClick={() => setRole(r)}>
                {ROLE_LABEL[r]}
              </button>
            ))}
          </div>
        </div>
        <label className="field">
          <span>WhatsApp number</span>
          <input className="form-input" type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required placeholder="+977 98XXXXXXXX" />
          <small>Include the country code. A 10-digit Nepali mobile (98…/97…) is assumed to be +977.</small>
        </label>
        <label className="check">
          <input type="checkbox" checked={optIn} onChange={(e) => setOptIn(e.target.checked)} />
          <span>They&apos;ve agreed to get trek messages from Peak Pursuit on WhatsApp</span>
        </label>
        <label className="field">
          <span>Notes</span>
          <textarea className="form-textarea" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Certifications, languages, peaks they lead… (office only)" />
        </label>
        {staff && (
          <label className="check">
            <input type="checkbox" checked={active} onChange={(e) => setActive(e.target.checked)} />
            <span>Active (can be assigned to new treks)</span>
          </label>
        )}
        <div className="modal-actions">
          <button type="button" className="btn btn-ghost btn-sm" onClick={onClose}>
            Cancel
          </button>
          <button type="submit" className="btn btn-primary btn-sm" disabled={busy}>
            {busy ? "Saving…" : staff ? "Save" : "Add"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
