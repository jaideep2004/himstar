"use client";

import { useEffect, useState, type FormEvent } from "react";
import CampaignOutlined from "@mui/icons-material/CampaignOutlined";

type Template = {
  key: string;
  channel: string;
  subject?: string;
  body: string;
  variables?: string[];
  enabled?: boolean;
};

const eventKeys = ["kyc.approved", "kyc.rejected", "contest.started", "video.approved", "winner.declared", "withdrawal.approved"];
const channels = ["email", "sms", "push", "in_app"];

function channelColor(ch: string): string {
  const map: Record<string, string> = { email: "pill-soft-info", sms: "pill-soft-success", push: "pill-soft-primary", in_app: "pill-soft-warning" };
  return map[ch] ?? "pill-soft-neutral";
}

export function AdminNotificationsPage() {
  const [templates, setTemplates] = useState<Template[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const [message, setMessage] = useState("");

  async function refresh() {
    try {
      const res = await fetch("/api/admin/notification-templates", { cache: "no-store" });
      const d = (await res.json()) as { templates?: Template[] };
      if (res.ok) setTemplates(d.templates ?? []);
    } catch { setTemplates([]); }
  }

  useEffect(() => { let ignore = false; async function load() { try { const res = await fetch("/api/admin/notification-templates", { cache: "no-store" }); const d = (await res.json()) as { templates?: Template[] }; if (ignore) return; if (!res.ok) { setStatus("error"); return; } setTemplates(d.templates ?? []); setStatus("idle"); } catch { if (!ignore) setStatus("error"); } } void load(); return () => { ignore = true; }; }, []);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      const res = await fetch("/api/admin/notification-templates", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          key: String(form.get("key") ?? ""),
          channel: String(form.get("channel") ?? ""),
          subject: String(form.get("subject") ?? "") || undefined,
          body: String(form.get("body") ?? ""),
          variables: String(form.get("variables") ?? "").split(",").map((s) => s.trim()).filter(Boolean),
          enabled: form.get("enabled") === "on",
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) { setMessage(data.error ?? "Template save failed."); return; }
      formEl.reset();
      setMessage("Template saved.");
      await refresh();
    } catch { setMessage("Template save failed."); }
  }

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Message system</p>
        <h1>Notification Templates</h1>
        <p className="page-head-desc">Template-driven notifications by event key and channel. Services stay free of hardcoded copy.</p>
      </div>

      <div className="action-card-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <section className="card-elevated" style={{ padding: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16 }}>
            <CampaignOutlined style={{ fontSize: 18, color: "var(--primary)" }} />
            <h2 style={{ fontSize: 18, margin: 0 }}>Create template</h2>
          </div>
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 16 }}>
            <div className="input-field"><label>Event key</label><select name="key" defaultValue="kyc.approved" className="input-control">{eventKeys.map((k) => <option key={k} value={k}>{k}</option>)}</select></div>
            <div className="input-field"><label>Channel</label><select name="channel" defaultValue="email" className="input-control">{channels.map((ch) => <option key={ch} value={ch}>{ch}</option>)}</select></div>
            <div className="input-field"><label>Subject</label><input name="subject" placeholder="Optional subject" className="input-control" /></div>
            <div className="input-field"><label>Variables</label><input name="variables" placeholder="name, contest" className="input-control" /></div>
            <div className="input-field"><label>Body</label><textarea name="body" placeholder="Hi {{name}}, your update is ready." className="input-control" style={{ minHeight: 100 }} /></div>
            <label style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14 }}><input name="enabled" type="checkbox" defaultChecked /> Enabled</label>
            {message ? <p className="banner-message banner-message-success">{message}</p> : null}
            <button className="btn-compact btn-compact-primary" type="submit" style={{ alignSelf: "flex-start" }}>Save template</button>
          </form>
        </section>

        <section className="card-elevated" style={{ padding: 0, overflow: "hidden" }}>
          <div className="table-wrap" style={{ border: 0, borderRadius: 0 }}>
            <table className="table-inner">
              <thead>
                <tr><th>Event</th><th>Channel</th><th>Status</th><th>Variables</th></tr>
              </thead>
              <tbody>
                {status === "loading" ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i}>
                      <td><span className="skeleton-bar" style={{ width: "60%", height: 16, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: 40, height: 16, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: 50, height: 22, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: "30%", height: 14, display: "inline-block" }} /></td>
                    </tr>
                  ))
                ) : null}
                {status === "idle" && templates.length === 0 ? <tr><td colSpan={4} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>No templates yet.</td></tr> : null}
                {templates.map((t) => (
                  <tr key={`${t.key}-${t.channel}`}>
                    <td><strong>{t.key}</strong></td>
                    <td><span className={`pill-soft ${channelColor(t.channel)}`}>{t.channel}</span></td>
                    <td><span className={`pill-soft ${t.enabled ? "pill-soft-success" : "pill-soft-neutral"}`}>{t.enabled ? "enabled" : "disabled"}</span></td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)", fontFamily: "monospace" }}>{t.variables?.join(", ") || "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </main>
  );
}
