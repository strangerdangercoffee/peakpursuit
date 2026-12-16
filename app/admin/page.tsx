"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import Icon, { type IconName } from "@/components/Icon";
import "./admin.css";
import { api } from "./_lib/api";
import SchedulePanel from "./_components/SchedulePanel";
import TeamPanel from "./_components/TeamPanel";
import MessagesPanel from "./_components/MessagesPanel";
import PayoutsPanel from "./_components/PayoutsPanel";
import SettingsPanel from "./_components/SettingsPanel";
import DepartureDrawer from "./_components/DepartureDrawer";
import { PortalContext, type Toast } from "./_components/context";

type PanelId = "schedule" | "team" | "payouts" | "messages" | "settings";

const NAV: { id: PanelId; icon: IconName; label: string }[] = [
  { id: "schedule", icon: "calendar", label: "Scheduled treks" },
  { id: "team", icon: "team", label: "Guides" },
  { id: "payouts", icon: "bank", label: "Partner payouts" },
  { id: "messages", icon: "chat", label: "WhatsApp messages" },
  { id: "settings", icon: "settings", label: "WhatsApp setup" },
];

interface Session {
  admin: boolean;
  configured: boolean;
  whatsappLive: boolean | null;
}

export default function AdminPage() {
  const [session, setSession] = useState<Session | null>(null);

  const refreshSession = useCallback(async () => {
    try {
      setSession(await api<Session>("session"));
    } catch {
      setSession({ admin: false, configured: true, whatsappLive: null });
    }
  }, []);

  useEffect(() => {
    void refreshSession();
    const onOut = () => setSession((s) => (s ? { ...s, admin: false } : s));
    window.addEventListener("pp:signed-out", onOut);
    return () => window.removeEventListener("pp:signed-out", onOut);
  }, [refreshSession]);

  if (!session) return <div className="pp-splash">Loading…</div>;
  if (!session.admin) return <Login configured={session.configured} onSignedIn={refreshSession} />;
  return <Portal live={Boolean(session.whatsappLive)} onSignOut={() => setSession({ ...session, admin: false })} />;
}

// ── Sign in ───────────────────────────────────────────────────────────────

function Login({ configured, onSignedIn }: { configured: boolean; onSignedIn: () => void }) {
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(configured ? null : "Sign-in isn't set up yet: add ADMIN_PASSWORD (8+ characters) to .env.local and restart the server.");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await api("session", { body: { password } });
      onSignedIn();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Sign-in failed.");
      setBusy(false);
    }
  }

  return (
    <div className="login-screen">
      <div className="login-visual">
        <div className="login-visual-text">
          <div className="login-kicker">Guide Operations</div>
          <h2>Peak Pursuit Admin</h2>
          <p>Schedule treks, assign guides, keep the team informed on WhatsApp.</p>
        </div>
      </div>
      <div className="login-panel">
        <form className="login-form" onSubmit={submit}>
          <div className="login-logo">
            Peak<span>Pursuit</span>
          </div>
          <div className="login-subtitle">Operations portal</div>
          {error && <div className="login-error is-visible">{error}</div>}
          <label className="login-label" htmlFor="pp-password">
            Password
          </label>
          <input
            id="pp-password"
            type="password"
            className="login-input"
            placeholder="••••••••"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoFocus
          />
          <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }} disabled={busy || !password}>
            {busy ? "Signing in…" : "Sign in"}
          </button>
          <div style={{ marginTop: "1.5rem", textAlign: "center" }}>
            <Link href="/" className="login-back">
              ← Back to website
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

// ── Portal shell ──────────────────────────────────────────────────────────

function readHash(): { panel: PanelId; trek: number | null } {
  const h = typeof window === "undefined" ? "" : window.location.hash.slice(1);
  const trek = /^trek-(\d+)$/.exec(h);
  if (trek) return { panel: "schedule", trek: Number(trek[1]) };
  return { panel: (NAV.some((n) => n.id === h) ? h : "schedule") as PanelId, trek: null };
}

function Portal({ live, onSignOut }: { live: boolean; onSignOut: () => void }) {
  const [panel, setPanel] = useState<PanelId>("schedule");
  const [openTrek, setOpenTrek] = useState<number | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  // Bumped after any change so lists refetch.
  const [version, setVersion] = useState(0);

  useEffect(() => {
    const sync = () => {
      const h = readHash();
      setPanel(h.panel);
      setOpenTrek(h.trek);
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), toast.tone === "error" ? 9000 : 6000);
    return () => clearTimeout(t);
  }, [toast]);

  const go = (p: PanelId) => {
    window.location.hash = p;
  };
  const openDeparture = (id: number | null) => {
    if (id) window.location.hash = `trek-${id}`;
    else history.replaceState(null, "", `#${panel}`), setOpenTrek(null);
  };

  async function signOut() {
    await api("session", { method: "DELETE" }).catch(() => {});
    onSignOut();
  }

  const ctx = {
    live,
    version,
    changed: () => setVersion((v) => v + 1),
    toast: (text: string, tone: Toast["tone"] = "ok") => setToast({ text, tone, at: Date.now() }),
    openDeparture,
  };

  return (
    <PortalContext.Provider value={ctx}>
      <div className="admin-app visible">
        <header className="admin-topbar">
          <div className="admin-logo">
            Peak<span>Pursuit</span> <small>Operations</small>
          </div>
          <div className="admin-user">
            <span className={live ? "wa-state wa-live" : "wa-state wa-sim"} title={live ? "Messages are sent on WhatsApp" : "WhatsApp isn't connected: messages are logged, not sent"}>
              {live ? "WhatsApp live" : "WhatsApp not connected"}
            </span>
            <button className="admin-signout" onClick={signOut}>
              Sign out
            </button>
          </div>
        </header>

        <nav className="admin-tabs" aria-label="Sections">
          {NAV.map((n) => (
            <button key={n.id} className={panel === n.id ? "active" : ""} onClick={() => go(n.id)}>
              {n.label}
            </button>
          ))}
        </nav>

        <div className="admin-body">
          <nav className="admin-nav" aria-label="Sections">
            {NAV.map((n) => (
              <button key={n.id} className={panel === n.id ? "admin-nav-item active" : "admin-nav-item"} onClick={() => go(n.id)}>
                <Icon name={n.icon} /> {n.label}
              </button>
            ))}
            <div className="admin-nav-foot">
              <Link href="/">← Website</Link>
            </div>
          </nav>

          <main className="admin-content">
            {panel === "schedule" && <SchedulePanel />}
            {panel === "team" && <TeamPanel />}
            {panel === "payouts" && <PayoutsPanel />}
            {panel === "messages" && <MessagesPanel />}
            {panel === "settings" && <SettingsPanel />}
          </main>
        </div>

        {openTrek && <DepartureDrawer id={openTrek} onClose={() => openDeparture(null)} />}

        {toast && (
          <div className={`pp-toast pp-toast-${toast.tone}`} role="status" key={toast.at}>
            {toast.text}
            <button aria-label="Dismiss" onClick={() => setToast(null)}>
              ×
            </button>
          </div>
        )}
      </div>
    </PortalContext.Provider>
  );
}
