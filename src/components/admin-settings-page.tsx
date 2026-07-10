"use client";

import { useEffect, useState, type FormEvent } from "react";
import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";
import HowToVoteOutlined from "@mui/icons-material/HowToVoteOutlined";
import PublicOutlined from "@mui/icons-material/PublicOutlined";
import MailOutlineOutlined from "@mui/icons-material/MailOutlineOutlined";
import BuildCircleOutlined from "@mui/icons-material/BuildCircleOutlined";

type PlatformSettings = {
  platformName: string;
  supportEmail: string;
  registrationEnabled: boolean;
  votingEnabled: boolean;
  maintenanceMode: boolean;
  updatedAt?: string;
};

const fallback: PlatformSettings = {
  platformName: "Himstar",
  supportEmail: "support@himstar.in",
  registrationEnabled: true,
  votingEnabled: true,
  maintenanceMode: false,
};

type Status = "idle" | "loading" | "saving" | "success" | "error";

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<PlatformSettings>(fallback);
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadSettings() {
      try {
        const response = await fetch("/api/admin/settings", { cache: "no-store" });
        if (response.ok) {
          const data = (await response.json()) as { settings?: PlatformSettings };
          if (!ignore) {
            setSettings(data.settings ?? fallback);
            setStatus("idle");
          }
        } else {
          if (!ignore) setStatus("error");
        }
      } catch { if (!ignore) setStatus("error"); }
    }
    void loadSettings();
    return () => { ignore = true; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          platformName: String(form.get("platformName") ?? ""),
          supportEmail: String(form.get("supportEmail") ?? ""),
          registrationEnabled: form.get("registrationEnabled") === "on",
          votingEnabled: form.get("votingEnabled") === "on",
          maintenanceMode: form.get("maintenanceMode") === "on",
        }),
      });
      const data = (await res.json()) as { settings?: PlatformSettings; error?: string };
      if (!res.ok) {
        setStatus("error");
        setMessage(data.error ?? "Settings update failed.");
        return;
      }
      setSettings(data.settings ?? settings);
      setStatus("success");
      setMessage("Settings saved successfully.");
    } catch { setStatus("error"); setMessage("Settings update failed."); }
  }

  const toggles = [
    { key: "registrationEnabled", label: "Registration enabled", desc: "Allow new user signups", icon: <PublicOutlined />, checked: settings.registrationEnabled },
    { key: "votingEnabled", label: "Voting enabled", desc: "Public voting on contest entries", icon: <HowToVoteOutlined />, checked: settings.votingEnabled },
    { key: "maintenanceMode", label: "Maintenance mode", desc: "Show maintenance page to visitors", icon: <BuildCircleOutlined />, checked: settings.maintenanceMode },
  ];

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">System</p>
        <h1>Platform Settings</h1>
        <p className="page-head-desc">Control public registration, voting availability, maintenance flag, and support contact.</p>
      </div>

      <div className="hero-stats-row" style={{ marginBottom: 28 }}>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Registration</span>
          <strong className="hero-stat-value" style={{ color: settings.registrationEnabled ? "#22c55e" : "#ef4444" }}>
            {status === "loading" ? <span className="skeleton-bar" style={{ width: 50, height: 24, display: "inline-block" }} /> : settings.registrationEnabled ? "Open" : "Closed"}
          </strong>
          <span className="hero-stat-detail">Public signups</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Voting</span>
          <strong className="hero-stat-value" style={{ color: settings.votingEnabled ? "#22c55e" : "#ef4444" }}>
            {status === "loading" ? <span className="skeleton-bar" style={{ width: 50, height: 24, display: "inline-block" }} /> : settings.votingEnabled ? "Open" : "Closed"}
          </strong>
          <span className="hero-stat-detail">Public voting</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Maintenance</span>
          <strong className="hero-stat-value" style={{ color: settings.maintenanceMode ? "#f59e0b" : "#22c55e" }}>
            {status === "loading" ? <span className="skeleton-bar" style={{ width: 50, height: 24, display: "inline-block" }} /> : settings.maintenanceMode ? "On" : "Off"}
          </strong>
          <span className="hero-stat-detail">Platform availability</span>
        </article>
      </div>

      <div style={{ display: "grid", gap: 20, maxWidth: 720 }}>
        <article className="card-elevated" style={{ padding: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
            <span style={{ display: "grid", width: 44, height: 44, placeItems: "center", borderRadius: 12, background: "rgba(139,92,246,0.14)", color: "var(--primary-light)" }}>
              <SettingsOutlined />
            </span>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 950 }}>General settings</h2>
              <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>Platform identity and contact details</p>
            </div>
          </div>

          {status === "loading" ? (
            <div style={{ display: "grid", gap: 20 }}>
              {Array.from({ length: 2 }).map((_, i) => (
                <div key={i}><span className="skeleton-bar" style={{ width: "40%", height: 16, display: "inline-block", marginBottom: 8 }} /><div className="skeleton-bar" style={{ width: "100%", height: 48, display: "block" }} /></div>
              ))}
            </div>
          ) : (
            <form onSubmit={submit} style={{ display: "grid", gap: 22 }}>
              <div className="input-field">
                <label>Platform name</label>
                <input name="platformName" defaultValue={settings.platformName} className="input-control" required />
              </div>
              <div className="input-field">
                <label>Support email</label>
                <div style={{ position: "relative" }}>
                  <input name="supportEmail" type="email" defaultValue={settings.supportEmail} className="input-control" required style={{ paddingLeft: 40 }} />
                  <MailOutlineOutlined style={{ position: "absolute", left: 12, top: "50%", transform: "translateY(-50%)", fontSize: 18, color: "var(--text-muted)", pointerEvents: "none" }} />
                </div>
              </div>

              <hr className="section-divider" style={{ margin: "4px 0" }} />

              <div className="input-field">
                <label>Feature toggles</label>
                <div style={{ display: "grid", gap: 12 }}>
                  {toggles.map((t) => (
                    <label key={t.key} className="toggle-row" style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: "var(--radius-sm)", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.02)", cursor: "pointer" }}>
                      <span style={{ display: "grid", width: 36, height: 36, placeItems: "center", borderRadius: 10, background: "rgba(139,92,246,0.1)", color: "var(--primary-light)", fontSize: 18, flexShrink: 0 }}>{t.icon}</span>
                      <div style={{ flex: 1 }}>
                        <strong style={{ fontSize: 14, display: "block" }}>{t.label}</strong>
                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.desc}</span>
                      </div>
                      <div className="toggle-switch" style={{ position: "relative", width: 44, height: 24, borderRadius: 999, background: t.checked ? "var(--gradient-primary)" : "rgba(255,255,255,0.12)", transition: "background 160ms ease", flexShrink: 0 }}>
                        <input name={t.key} type="checkbox" defaultChecked={t.checked} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
                        <span style={{ position: "absolute", top: 2, left: t.checked ? "calc(100% - 22px)" : 2, width: 20, height: 20, borderRadius: 999, background: "#fff", transition: "left 160ms ease", boxShadow: "0 1px 4px rgba(0,0,0,0.3)" }} />
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {message ? (
                <div className={`banner-message ${status === "error" ? "banner-message-error" : "banner-message-success"}`}>
                  {status === "error" ? <ErrorOutlineOutlined /> : <CheckCircleOutlineOutlined />}
                  {message}
                </div>
              ) : null}

              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, flexWrap: "wrap" }}>
                {settings.updatedAt ? (
                  <span style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    <ShieldOutlined style={{ fontSize: 13, marginRight: 4, verticalAlign: "middle" }} />
                    Last updated {new Date(settings.updatedAt).toLocaleString()}
                  </span>
                ) : <span />}
                <button className="btn-compact btn-compact-primary" type="submit" disabled={status === "saving"} style={{ minHeight: 44, padding: "0 28px" }}>
                  {status === "saving" ? "Saving..." : "Save settings"}
                </button>
              </div>
            </form>
          )}
        </article>
      </div>
    </main>
  );
}
