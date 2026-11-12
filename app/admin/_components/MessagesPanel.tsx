"use client";

import { useEffect, useState } from "react";
import type { MessageRow } from "@/lib/ops/types";
import { api } from "../_lib/api";
import { usePortal } from "./context";
import MessageItem from "./MessageItem";

type Filter = "all" | "problems" | "replies";

export default function MessagesPanel() {
  const { version, live } = usePortal();
  const [list, setList] = useState<MessageRow[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  useEffect(() => {
    api<{ messages: MessageRow[] }>("messages").then(
      (r) => setList(r.messages),
      (e: Error) => setError(e.message),
    );
  }, [version]);

  const problems = (list ?? []).filter((m) => m.status === "failed" || m.status === "skipped");
  const shown = (list ?? []).filter((m) => (filter === "problems" ? m.status === "failed" || m.status === "skipped" : filter === "replies" ? m.direction === "in" : true));

  return (
    <section>
      <div className="panel-head">
        <div>
          <h1 className="panel-title">WhatsApp messages</h1>
          <p className="panel-sub">Everything sent to the team and every reply. Open a message to read it in English or in the Nepali that was sent.</p>
        </div>
      </div>

      {!live && (
        <div className="pp-alert pp-alert-warn">
          WhatsApp isn&apos;t connected yet, so messages are logged here (“Logged only”) but not delivered. Once it&apos;s set up, open a logged message and choose{" "}
          <strong>Send now</strong> to deliver it. See <a href="#settings">WhatsApp setup</a>.
        </div>
      )}

      <div className="seg" role="tablist">
        {(
          [
            ["all", "All"],
            ["problems", `Problems${problems.length ? ` (${problems.length})` : ""}`],
            ["replies", "Replies"],
          ] as [Filter, string][]
        ).map(([f, label]) => (
          <button key={f} role="tab" aria-selected={filter === f} className={filter === f ? "active" : ""} onClick={() => setFilter(f)}>
            {label}
          </button>
        ))}
      </div>

      {error && <div className="pp-alert pp-alert-error">{error}</div>}
      {!list && !error && <div className="pp-empty">Loading…</div>}
      {list && shown.length === 0 && <div className="pp-empty">{filter === "problems" ? "No problems. Every message went out." : "No messages yet."}</div>}
      <div className="msg-list msg-list-card">
        {shown.map((m) => (
          <MessageItem key={m.id} m={m} showTrek />
        ))}
      </div>
    </section>
  );
}
