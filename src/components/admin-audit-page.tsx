"use client";

import { useEffect, useMemo, useState } from "react";
import FilterListOutlined from "@mui/icons-material/FilterListOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";

type AuditLog = {
  _id?: string;
  actorId: string;
  action: string;
  entityType: string;
  entityId: string;
  createdAt?: string;
};

const problematicActions = ["permission.denied", "kyc.review", "video.moderation", "wallet.ledger.append", "users.update"];

function isProblematic(log: AuditLog) {
  return problematicActions.includes(log.action);
}

type TimeFilter = "24h" | "7d" | "30d" | "all";

export function AdminAuditPage() {
  const [logs, setLogs] = useState<AuditLog[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const [message, setMessage] = useState("");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("7d");
  const [actionFilter, setActionFilter] = useState<string>("all");

  useEffect(() => {
    let ignore = false;
    async function loadAudit() {
      try {
        const response = await fetch("/api/admin/audit", { cache: "no-store" });
        const data = (await response.json()) as { auditLogs?: AuditLog[]; error?: string };
        if (ignore) return;
        if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load audit logs."); return; }
        setLogs(data.auditLogs ?? []);
        setStatus("idle");
      } catch { if (!ignore) { setStatus("error"); setMessage("Unable to load audit logs."); } }
    }
    void loadAudit();
    return () => { ignore = true; };
  }, []);

  const actionTypes = useMemo(() => {
    const types = new Set(logs.map((l) => l.action));
    return ["all", ...Array.from(types).sort()];
  }, [logs]);

  const [now, setNow] = useState(() => Date.now());
  useEffect(() => { const id = setInterval(() => setNow(Date.now()), 60_000); return () => clearInterval(id); }, []);

  const filteredLogs = useMemo(() => {
    const timeMs: Record<TimeFilter, number> = { "24h": 86_400_000, "7d": 7 * 86_400_000, "30d": 30 * 86_400_000, "all": Infinity };
    const cutoff = now - timeMs[timeFilter];
    return logs.filter((log) => {
      if (log.createdAt && new Date(log.createdAt).getTime() < cutoff) return false;
      if (actionFilter !== "all" && log.action !== actionFilter) return false;
      return true;
    });
  }, [logs, timeFilter, actionFilter, now]);

  const actionCount = useMemo(() => new Set(filteredLogs.map((l) => l.action)).size, [filteredLogs]);
  const problematicCount = useMemo(() => filteredLogs.filter(isProblematic).length, [filteredLogs]);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Audit</p>
        <h1>Audit Logs</h1>
        <p className="page-head-desc">Admin-sensitive events across auth, KYC, contests, wallet, and moderation.</p>
      </div>

      <div className="hero-stats-row" style={{ marginBottom: 28 }}>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Showing</span>
          <strong className="hero-stat-value">{filteredLogs.length}</strong>
          <span className="hero-stat-detail">Filtered events</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Action Types</span>
          <strong className="hero-stat-value">{actionCount}</strong>
          <span className="hero-stat-detail">Distinct operations</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Problematic</span>
          <strong className="hero-stat-value" style={{ color: problematicCount > 0 ? "#f59e0b" : "#22c55e" }}>{problematicCount}</strong>
          <span className="hero-stat-detail">Needs review</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Retention</span>
          <strong className="hero-stat-value" style={{ color: "#38b2f6" }}>Append-only</strong>
          <span className="hero-stat-detail">Immutable history</span>
        </article>
      </div>

      <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center", marginBottom: 20 }}>
        <FilterListOutlined style={{ fontSize: 18, color: "var(--text-muted)" }} />
        <div className="tab-group" style={{ display: "flex", gap: 4, padding: 4, border: "1px solid var(--glass-border)", borderRadius: "var(--radius-sm)", background: "rgba(255,255,255,0.02)" }}>
          {(["24h", "7d", "30d", "all"] as const).map((t) => (
            <button className={`tab-item ${timeFilter === t ? "tab-item-active" : ""}`} key={t} type="button" onClick={() => setTimeFilter(t)} style={{ minHeight: 34, padding: "0 14px", fontSize: 13 }}>
              {t === "24h" ? "Last 24 hours" : t === "7d" ? "Last 7 days" : t === "30d" ? "Last 30 days" : "All time"}
            </button>
          ))}
        </div>
        <select className="input-control" style={{ width: "auto", minHeight: 38, fontSize: 13 }} value={actionFilter} onChange={(e) => setActionFilter(e.target.value)}>
          {actionTypes.map((a) => (
            <option key={a} value={a}>{a === "all" ? "All actions" : a}</option>
          ))}
        </select>
      </div>

      <div className="table-wrap">
        <table className="table-inner">
          <thead><tr><th>Action</th><th>Entity</th><th>Actor</th><th>Date</th></tr></thead>
          <tbody>
            {status === "loading" ? (
              Array.from({ length: 3 }).map((_, i) => (
                <tr key={i}>
                  <td><span className="skeleton-bar" style={{ width: 60, height: 22, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: "50%", height: 16, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: "30%", height: 14, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: 80, height: 14, display: "inline-block" }} /></td>
                </tr>
              ))
            ) : null}
            {status === "error" ? <tr><td colSpan={4} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>{message}</td></tr> : null}
            {status === "idle" && filteredLogs.length === 0 ? <tr><td colSpan={4} style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No audit logs match the current filters.</td></tr> : null}
            {filteredLogs.map((log, idx) => (
              <tr key={log._id ?? `${log.action}-${log.createdAt}-${idx}`} style={{
                animation: `fadeSlideIn 0.2s ease ${idx * 0.02}s both`,
                background: isProblematic(log) ? "rgba(245,158,11,0.04)" : undefined,
              }}>
                <td>
                  <span className={`pill-soft ${isProblematic(log) ? "pill-soft-warning" : log.action.startsWith("auth.") ? "pill-soft-info" : "pill-soft-primary"}`} style={{ fontSize: 12 }}>
                    {isProblematic(log) ? <WarningAmberOutlined style={{ fontSize: 13 }} /> : null}
                    {log.action}
                  </span>
                </td>
                <td>
                  <strong>{log.entityType}</strong>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}><code className="code-id">{log.entityId}</code></div>
                </td>
                <td style={{ fontSize: 13, color: "var(--text-secondary)", fontFamily: "monospace" }}>{log.actorId}</td>
                <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{log.createdAt ? new Date(log.createdAt).toLocaleString() : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
