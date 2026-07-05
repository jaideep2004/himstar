"use client";

import { useEffect, useState, type FormEvent } from "react";
import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import NotificationsOutlined from "@mui/icons-material/NotificationsOutlined";
import LanguageOutlined from "@mui/icons-material/LanguageOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import SmsOutlined from "@mui/icons-material/SmsOutlined";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
type User = {
  name?: string;
  email?: string;
  preferences?: {
    language?: string;
    emailNotifications?: boolean;
    smsNotifications?: boolean;
    publicProfile?: boolean;
  };
};

type Status = "idle" | "loading" | "saving" | "success" | "error";

export function ParticipantSettingsPage() {
  const [user, setUser] = useState<User | null>(null);
  const [status, setStatus] = useState<Status>("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadUser() {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as { user?: User | null };
        if (!ignore) {
          setUser(data.user ?? null);
          setStatus("idle");
        }
      } else {
        if (!ignore) setStatus("error");
      }
    }
    void loadUser();
    return () => { ignore = true; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const res = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        preferences: {
          language: String(form.get("language") ?? "English"),
          emailNotifications: form.get("emailNotifications") === "on",
          smsNotifications: form.get("smsNotifications") === "on",
          publicProfile: form.get("publicProfile") === "on",
        },
      }),
    });
    if (!res.ok) {
      setStatus("error");
      setMessage("Settings update failed.");
      return;
    }
    setStatus("success");
    setMessage("Settings saved.");
  }

  const name = user?.name ?? "User";
  const initials = name.slice(0, 2).toUpperCase();

  const toggles = [
    { key: "emailNotifications", label: "Email notifications", desc: "Receive contest updates and results via email", icon: <EmailOutlined />, defaultChecked: user?.preferences?.emailNotifications ?? true },
    { key: "smsNotifications", label: "SMS notifications", desc: "Get text alerts for important updates", icon: <SmsOutlined />, defaultChecked: user?.preferences?.smsNotifications ?? false },
    { key: "publicProfile", label: "Public profile visible", desc: "Allow other participants to see your profile", icon: <VisibilityOutlined />, defaultChecked: user?.preferences?.publicProfile ?? true },
  ];

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Account</p>
        <h1>Settings</h1>
        <p className="page-head-desc">Manage notification preferences and viewer-facing profile visibility.</p>
      </div>

      <div style={{ display: "grid", gap: 20, maxWidth: 640 }}>
        <article className="card-elevated" style={{ padding: 28 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24, paddingBottom: 20, borderBottom: "1px solid var(--border-secondary)" }}>
            <span className="avatar" style={{ width: 52, height: 52, fontSize: 18 }}>{initials}</span>
            <div>
              <h2 style={{ margin: 0, fontSize: 18, fontWeight: 950 }}>{name}</h2>
              <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>{user?.email ?? "Loading..."}</p>
            </div>
          </div>

          {status === "loading" ? (
            <div style={{ display: "grid", gap: 20 }}>
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i}><span className="skeleton-bar" style={{ width: "30%", height: 16, display: "inline-block", marginBottom: 8 }} /><div className="skeleton-bar" style={{ width: "100%", height: 48, display: "block" }} /></div>
              ))}
            </div>
          ) : (
            <form onSubmit={submit} style={{ display: "grid", gap: 22 }}>
              <div className="input-field">
                <label><LanguageOutlined style={{ fontSize: 16, marginRight: 6, verticalAlign: "middle", color: "var(--text-muted)" }} /> Language</label>
                <select name="language" defaultValue={user?.preferences?.language ?? "English"} className="input-control">
                  <option>English</option>
                  <option>Hindi</option>
                </select>
              </div>

              <hr className="section-divider" style={{ margin: "4px 0" }} />

              <div className="input-field">
                <label><NotificationsOutlined style={{ fontSize: 16, marginRight: 6, verticalAlign: "middle", color: "var(--text-muted)" }} /> Notification preferences</label>
                <div style={{ display: "grid", gap: 10 }}>
                  {toggles.map((t) => (
                    <label key={t.key} className="toggle-row" style={{ display: "flex", alignItems: "center", gap: 14, padding: "12px 16px", borderRadius: "var(--radius-sm)", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.02)", cursor: "pointer" }}>
                      <span style={{ display: "grid", width: 36, height: 36, placeItems: "center", borderRadius: 10, background: "rgba(139,92,246,0.1)", color: "var(--primary-light)", fontSize: 18, flexShrink: 0 }}>{t.icon}</span>
                      <div style={{ flex: 1 }}>
                        <strong style={{ fontSize: 14, display: "block" }}>{t.label}</strong>
                        <span style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.desc}</span>
                      </div>
                      <div className="toggle-switch" style={{ position: "relative", width: 44, height: 24, borderRadius: 999, background: t.defaultChecked ? "var(--gradient-primary)" : "rgba(255,255,255,0.12)", transition: "background 160ms ease", flexShrink: 0 }}>
                        <input name={t.key} type="checkbox" defaultChecked={t.defaultChecked} style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }} />
                        <span style={{ position: "absolute", top: 2, left: t.defaultChecked ? "calc(100% - 22px)" : 2, width: 20, height: 20, borderRadius: 999, background: "#fff", transition: "left 160ms ease", boxShadow: "0 1px 4px rgba(0,0,0,0.3)" }} />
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

              <button className="btn-compact btn-compact-primary" type="submit" disabled={status === "saving"} style={{ alignSelf: "flex-start", minHeight: 44, padding: "0 28px" }}>
                {status === "saving" ? "Saving..." : "Save settings"}
              </button>
            </form>
          )}
        </article>
      </div>
    </main>
  );
}
