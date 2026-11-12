"use client";

import { useState } from "react";
import type { DeliveryReport, MessageRow } from "@/lib/ops/types";
import { api, describeReport, fmtDate, fmtWhen, prettyPhone } from "../_lib/api";
import { usePortal } from "./context";

const KIND_LABEL: Record<string, string> = {
  assigned: "Assigned",
  updated: "Trek changed",
  cancelled: "Trek cancelled",
  removed: "Taken off trek",
  reply: "Button reply",
  text: "Message",
};

const STATUS_LABEL: Record<string, string> = {
  queued: "Sending…",
  sent: "Sent",
  delivered: "Delivered",
  read: "Read",
  failed: "Failed",
  simulated: "Logged only",
  skipped: "Not sent",
  received: "Received",
};

export default function MessageItem({ m, showTrek = false }: { m: MessageRow; showTrek?: boolean }) {
  const { live, changed, toast } = usePortal();
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<"en" | "ne">("en");
  const [busy, setBusy] = useState(false);
  const canRetry = m.direction === "out" && ["failed", "simulated", "skipped"].includes(m.status);

  async function retry() {
    setBusy(true);
    try {
      const r = await api<{ report: DeliveryReport }>(`messages/${m.id}/retry`, { method: "POST" });
      toast(describeReport(r.report, live) ?? "Resent.", r.report.failed || r.report.skipped ? "warn" : "ok");
      changed();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Couldn't resend.", "error");
    } finally {
      setBusy(false);
    }
  }

  const text = lang === "en" && m.bodyEn ? m.bodyEn : m.body;
  return (
    <div className={`msg msg-${m.direction}`}>
      <button className="msg-head" onClick={() => setOpen((o) => !o)} aria-expanded={open}>
        <span className="msg-dir" aria-hidden>
          {m.direction === "out" ? "→" : "←"}
        </span>
        <span className="msg-who">
          <strong>{m.staffName ?? (m.phone ? prettyPhone(m.phone) : "Unknown number")}</strong>
          <span className="msg-kind">{m.direction === "in" && m.kind === "reply" ? `Tapped “${m.body}”` : KIND_LABEL[m.kind] ?? m.kind}</span>
          {showTrek && m.trekTitle && (
            <span className="msg-trek">
              {m.trekTitle}
              {m.startDate ? ` · ${fmtDate(m.startDate)}` : ""}
            </span>
          )}
        </span>
        <span className={`msg-status msg-status-${m.status}`}>{STATUS_LABEL[m.status] ?? m.status}</span>
        <span className="msg-when">{fmtWhen(m.createdAt)}</span>
      </button>
      {m.error && <div className="msg-error">{m.error}</div>}
      {open && (
        <div className="msg-body">
          {m.bodyEn && (
            <div className="seg seg-sm">
              <button className={lang === "en" ? "active" : ""} onClick={() => setLang("en")}>
                English (for you)
              </button>
              <button className={lang === "ne" ? "active" : ""} onClick={() => setLang("ne")}>
                नेपाली (as sent)
              </button>
            </div>
          )}
          <pre lang={lang === "ne" || !m.bodyEn ? "ne" : "en"}>{text}</pre>
          {canRetry && (
            <button className="btn btn-dark btn-sm" onClick={retry} disabled={busy}>
              {busy ? "Sending…" : m.status === "failed" ? "Try again" : "Send now"}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
