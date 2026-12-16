"use client";

import { useEffect, useState } from "react";
import type { Payout, PayoutState, PayoutTotals } from "@/lib/ops/types";
import { api, fmtDate } from "../_lib/api";
import { usePortal } from "./context";
import { Modal } from "./SchedulePanel";

type Filter = "action" | "approved" | "sent" | "upcoming" | "all";

const usd = (cents: number) => `${cents < 0 ? "−" : ""}$${(Math.abs(cents) / 100).toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

const STATE_LABEL: Record<PayoutState, string> = {
  upcoming: "Not due yet",
  needs_price: "Needs trip price",
  due: "Ready to approve",
  approved: "Approved · to wire",
  sent: "Sent",
  cancelled: "Cancelled trek",
};
const STATE_TONE: Record<PayoutState, string> = {
  upcoming: "status-pending",
  needs_price: "status-cancelled",
  due: "status-pending",
  approved: "status-pending",
  sent: "status-confirmed",
  cancelled: "status-cancelled",
};

export default function PayoutsPanel() {
  const { version, changed, toast, openDeparture } = usePortal();
  const [data, setData] = useState<{ payouts: Payout[]; totals: PayoutTotals } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("action");
  const [busyId, setBusyId] = useState<number | null>(null);
  const [sending, setSending] = useState<Payout | null>(null);
  const [reference, setReference] = useState("");

  useEffect(() => {
    let live = true;
    api<{ payouts: Payout[]; totals: PayoutTotals }>("payouts").then(
      (r) => live && setData(r),
      (e: Error) => live && setError(e.message),
    );
    return () => {
      live = false;
    };
  }, [version]);

  const inFilter = (p: Payout, f: Filter) =>
    f === "all" ||
    (f === "action" && (p.state === "due" || p.state === "needs_price")) ||
    (f === "approved" && p.state === "approved") ||
    (f === "sent" && p.state === "sent") ||
    (f === "upcoming" && p.state === "upcoming");
  const shown = (data?.payouts ?? []).filter((p) => inFilter(p, filter));
  const count = (f: Filter) => (data?.payouts ?? []).filter((p) => inFilter(p, f)).length;

  async function act(p: Payout, body: Record<string, unknown>, done: string) {
    setBusyId(p.departureId);
    try {
      await api(`payouts/${p.departureId}`, { body });
      toast(done);
      changed();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Couldn't update the payout.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <section>
      <div className="panel-head">
        <div>
          <h1 className="panel-title">Partner payouts</h1>
          <p className="panel-sub">
            We hold the online deposit and the partner collects the balance on arrival, so each booking settles as <strong>deposit collected − our commission</strong> (20% on
            clients we find, 10% on the partner&apos;s). Payouts open on the trek&apos;s start date. Nothing here moves money: approve, wire it from your bank, then record the
            reference.
          </p>
        </div>
        <a className="btn btn-primary btn-sm" href="/api/admin/payouts/export">
          Download wire list (CSV)
        </a>
      </div>

      {data && (
        <div className="admin-card settings-card">
          <div className="settings-status">
            <span>
              <strong>{usd(data.totals.dueCents)}</strong> ready to approve
            </span>
            <span>
              <strong>{usd(data.totals.approvedCents)}</strong> approved, waiting to be wired
            </span>
            {data.totals.owedToUsCents > 0 && (
              <span>
                <strong>{usd(data.totals.owedToUsCents)}</strong> owed to us by the partner
              </span>
            )}
          </div>
        </div>
      )}

      <div className="seg" role="tablist">
        {(
          [
            ["action", "Needs action"],
            ["approved", "To wire"],
            ["sent", "Sent"],
            ["upcoming", "Not due yet"],
            ["all", "All"],
          ] as [Filter, string][]
        ).map(([f, label]) => (
          <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
            {label} <span className="seg-count">{count(f)}</span>
          </button>
        ))}
      </div>

      {error && <div className="pp-alert pp-alert-error">{error}</div>}
      {!data && !error && <div className="pp-empty">Loading…</div>}
      {data && shown.length === 0 && <div className="pp-empty">Nothing here. Payouts appear once a booking&apos;s deposit has been paid online.</div>}

      <div className="payout-list">
        {shown.map((p) => {
          const net = p.netCents;
          const busy = busyId === p.departureId;
          return (
            <article key={p.departureId} className="admin-card payout-row">
              <div className="payout-main">
                <button className="linklike" onClick={() => openDeparture(p.departureId)}>
                  <strong>{p.trekTitle}</strong>
                </button>
                <div className="muted">
                  {fmtDate(p.startDate, { year: true })} · {p.clientName || "Client"}, {p.groupSize} {p.groupSize === 1 ? "trekker" : "trekkers"} ·{" "}
                  {p.clientSource === "partner" ? "Partner's client (10%)" : "Our client (20%)"}
                  {p.referralCode ? ` · code ${p.referralCode}` : ""}
                </div>
                <div className="muted">
                  Deposit {usd(p.depositCents)} − commission {p.commissionCents == null ? "?" : usd(p.commissionCents)}
                  {p.reference ? ` · wire ref ${p.reference}` : ""}
                </div>
              </div>
              <div className="payout-amount">
                {net == null ? (
                  <span className="muted">—</span>
                ) : net >= 0 ? (
                  <>
                    <strong>{usd(net)}</strong>
                    <small>we pay partner</small>
                  </>
                ) : (
                  <>
                    <strong>{usd(net)}</strong>
                    <small>partner owes us {usd(-net)}</small>
                  </>
                )}
              </div>
              <div className="payout-actions">
                <span className={`status-badge ${STATE_TONE[p.state]}`}>{STATE_LABEL[p.state]}</span>
                {p.state === "due" && (
                  <button className="btn btn-dark btn-sm" disabled={busy} onClick={() => act(p, { action: "approve" }, "Payout approved.")}>
                    Approve
                  </button>
                )}
                {p.state === "needs_price" && (
                  <button className="btn btn-ghost btn-sm" onClick={() => openDeparture(p.departureId)}>
                    Add price
                  </button>
                )}
                {p.state === "approved" && (
                  <>
                    <button
                      className="btn btn-primary btn-sm"
                      disabled={busy}
                      onClick={() => {
                        setSending(p);
                        setReference("");
                      }}
                    >
                      {(net ?? 0) >= 0 ? "Mark as wired" : "Mark as settled"}
                    </button>
                    <button className="btn btn-ghost btn-sm" disabled={busy} onClick={() => act(p, { action: "reopen" }, "Payout reopened.")}>
                      Reopen
                    </button>
                  </>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {sending && (
        <Modal title={(sending.netCents ?? 0) >= 0 ? "Record the wire" : "Record the settlement"} onClose={() => setSending(null)}>
          <div className="pp-form">
            <p className="muted">
              {sending.trekTitle} · {usd(sending.netCents ?? 0)}
            </p>
            <label className="field">
              <span>Bank reference (optional)</span>
              <input className="form-input" value={reference} onChange={(e) => setReference(e.target.value)} placeholder="Wire / transaction ID from your bank" autoFocus />
            </label>
            <div className="modal-actions">
              <button className="btn btn-ghost btn-sm" onClick={() => setSending(null)}>
                Cancel
              </button>
              <button
                className="btn btn-primary btn-sm"
                onClick={async () => {
                  const p = sending;
                  setSending(null);
                  await act(p, { action: "sent", reference }, "Marked as sent.");
                }}
              >
                Mark as sent
              </button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
