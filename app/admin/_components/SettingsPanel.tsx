"use client";

import { useEffect, useState } from "react";
import { api } from "../_lib/api";
import { usePortal } from "./context";

interface TemplateInfo {
  key: string;
  name: string;
  body: string;
  slots: string[];
  buttons: [string, string] | null;
  status: string | null;
  rejectedReason: string | null;
}

interface Status {
  live: boolean;
  apiVersion: string;
  templateLanguage: string;
  checks: Record<string, boolean>;
  remoteError: string | null;
  templates: TemplateInfo[];
}

const PURPOSE: Record<string, string> = {
  assigned: "Sent when someone is assigned to a trek (and when a cancelled trek is restored).",
  updated: "Sent to the whole team when dates, meeting point, group or notes change — or to one person when their role changes.",
  cancelled: "Sent to the whole team when a trek is cancelled.",
  removed: "Sent to someone taken off a trek.",
};

const CHECK_HELP: Record<string, string> = {
  WHATSAPP_TOKEN: "Permanent System User access token (Business Settings → System users)",
  WHATSAPP_PHONE_NUMBER_ID: "WhatsApp → API Setup → Phone number ID",
  WHATSAPP_BUSINESS_ACCOUNT_ID: "WhatsApp → API Setup → WhatsApp Business Account ID (for templates)",
  WHATSAPP_APP_SECRET: "App settings → Basic → App secret (verifies the webhook)",
  WHATSAPP_VERIFY_TOKEN: "Any long random string; paste the same value into the webhook setup",
};

export default function SettingsPanel() {
  const { toast } = usePortal();
  const [s, setS] = useState<Status | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [results, setResults] = useState<{ name: string; ok: boolean; message: string }[] | null>(null);
  const [origin, setOrigin] = useState("");
  const [codes, setCodes] = useState<string[] | null>(null);

  const load = () =>
    api<Status>("whatsapp").then(
      (r) => setS(r),
      (e: Error) => setError(e.message),
    );
  useEffect(() => {
    void load();
    setOrigin(window.location.origin);
    api<{ codes: string[] }>("referral").then((r) => setCodes(r.codes), () => setCodes([]));
  }, []);

  async function submit() {
    setSubmitting(true);
    try {
      const r = await api<{ results: { name: string; ok: boolean; message: string }[] }>("whatsapp", { method: "POST" });
      setResults(r.results);
      toast(r.results.every((x) => x.ok) ? "Templates submitted to Meta for review." : "Some templates couldn't be submitted — see below.", r.results.every((x) => x.ok) ? "ok" : "warn");
      await load();
    } catch (err) {
      toast(err instanceof Error ? err.message : "Couldn't submit.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section>
      <div className="panel-head">
        <div>
          <h1 className="panel-title">WhatsApp setup</h1>
          <p className="panel-sub">Messages go out through the WhatsApp Business Platform (Meta Cloud API) as pre-approved English templates.</p>
        </div>
      </div>
      {error && <div className="pp-alert pp-alert-error">{error}</div>}
      {!s && !error && <div className="pp-empty">Loading…</div>}

      {s && (
        <>
          <div className="admin-card settings-card">
            <div className="settings-status">
              <span className={s.live ? "wa-state wa-live" : "wa-state wa-sim"}>{s.live ? "Connected — messages are delivered" : "Not connected — messages are logged only"}</span>
              <span className="muted">
                Graph API {s.apiVersion} · template language code <code>{s.templateLanguage}</code>
              </span>
            </div>
            <h3>Environment</h3>
            <ul className="env-list">
              {Object.entries(s.checks).map(([k, ok]) => (
                <li key={k} className={ok ? "ok" : "missing"}>
                  <span aria-hidden>{ok ? "✓" : "○"}</span> <code>{k}</code> <span className="muted">— {CHECK_HELP[k]}</span>
                </li>
              ))}
            </ul>
            <h3>Webhook (delivery receipts &amp; button replies)</h3>
            <p className="muted">
              In your Meta app → WhatsApp → Configuration, set the callback URL to <code>{origin}/api/whatsapp/webhook</code>, use your <code>WHATSAPP_VERIFY_TOKEN</code>, and
              subscribe to the <code>messages</code> field. It has to be a public https address, so this works once the site is deployed (or through a tunnel such as ngrok).
            </p>
          </div>

          <div className="admin-card settings-card">
            <h3>Partner referral codes</h3>
            <p className="muted">
              Clients we find pay us 20% commission; the Nepali partner&apos;s own clients pay 10%. A booking made with one of these codes (typed at checkout, or through the
              link below) is logged automatically as a partner client. Set the codes in <code>PARTNER_REFERRAL_CODES</code> (comma-separated).
            </p>
            {codes && codes.length === 0 && <p className="muted">No codes set yet.</p>}
            <ul className="env-list">
              {(codes ?? []).map((c) => (
                <li key={c} className="ok">
                  <code>{c}</code> — share link: <code>{origin}/book?ref={c}</code>
                </li>
              ))}
            </ul>
          </div>

          <div className="admin-card settings-card">
            <div className="section-head">
              <h3>Message templates</h3>
              <button className="btn btn-dark btn-sm" onClick={submit} disabled={submitting || !s.checks.WHATSAPP_TOKEN || !s.checks.WHATSAPP_BUSINESS_ACCOUNT_ID}>
                {submitting ? "Submitting…" : "Submit templates to Meta"}
              </button>
            </div>
            <p className="muted">
              WhatsApp only allows businesses to start a conversation with templates Meta has approved (usually within a day). All messages are written in English
              and filed under <code>{s.templateLanguage}</code>; change it with <code>WHATSAPP_TEMPLATE_LANGUAGE</code> if needed.
            </p>
            {s.remoteError && <div className="pp-alert pp-alert-error">Couldn&apos;t read template status from Meta: {s.remoteError}</div>}
            {results && (
              <ul className="env-list">
                {results.map((r) => (
                  <li key={r.name} className={r.ok ? "ok" : "missing"}>
                    <code>{r.name}</code> — {r.message}
                  </li>
                ))}
              </ul>
            )}
            {s.templates.map((t) => (
              <TemplateCard key={t.key} t={t} />
            ))}
          </div>
        </>
      )}
    </section>
  );
}

function TemplateCard({ t }: { t: TemplateInfo }) {
  const status = t.status ?? "NOT SUBMITTED";
  const tone = status === "APPROVED" ? "status-confirmed" : status === "REJECTED" ? "status-cancelled" : "status-pending";
  return (
    <div className="tpl">
      <div className="tpl-head">
        <div>
          <code>{t.name}</code>
          <p className="muted">{PURPOSE[t.key]}</p>
        </div>
        <span className={`status-badge ${tone}`}>{status.replace(/_/g, " ").toLowerCase()}</span>
      </div>
      {t.rejectedReason && t.rejectedReason !== "NONE" && <div className="pp-alert pp-alert-error">Rejected: {t.rejectedReason}</div>}
      <pre lang="en">{t.body}</pre>
      {t.buttons && (
        <div className="tpl-buttons">
          {t.buttons.map((b) => (
            <span key={b}>{b}</span>
          ))}
        </div>
      )}
      <p className="muted tpl-slots">
        {t.slots.map((s, i) => (
          <span key={s}>
            <code>{`{{${i + 1}}}`}</code> {s}
            {i < t.slots.length - 1 ? " · " : ""}
          </span>
        ))}
      </p>
    </div>
  );
}
