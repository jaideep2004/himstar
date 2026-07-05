"use client";

import React from "react";
import Link from "next/link";
import SchoolOutlined from "@mui/icons-material/SchoolOutlined";
import { EmptyState } from "@/components/ui/workspace";

type Module = {
  _id?: string;
  title: string;
  description: string;
  contestId: string;
};

export function ParticipantModulePage({
  eyebrow,
  title,
  description,
  actionHref,
  actionLabel,
  fetchUrl,
}: {
  eyebrow?: string;
  title: string;
  description: string;
  actionHref?: string;
  actionLabel?: string;
  fetchUrl?: string;
}) {
  const [modules, setModules] = React.useState<Module[]>([]);
  const [status, setStatus] = React.useState<"loading" | "idle" | "error">("loading");

  React.useEffect(() => {
    const endpoint = fetchUrl;
    if (!endpoint) return;
    let ignore = false;
    async function load() {
      const res = await fetch(endpoint!, { cache: "no-store" });
      const data = (await res.json()) as { modules?: Module[]; error?: string };
      if (ignore) return;
      if (!res.ok) { setStatus("error"); return; }
      setModules(data.modules ?? []);
      setStatus("idle");
    }
    void load();
    return () => { ignore = true; };
  }, [fetchUrl]);

  const hasData = fetchUrl && modules.length > 0;

  return (
    <main className="ops-page">
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          {eyebrow ? <p className="page-head-eyebrow">{eyebrow}</p> : null}
          <h1>{title}</h1>
          <p className="page-head-desc">{description}</p>
        </div>
        {actionHref && actionLabel ? (
          <Link className="btn-compact btn-compact-primary" href={actionHref} style={{ fontSize: 13 }}>{actionLabel}</Link>
        ) : null}
      </div>

      {status === "loading" && fetchUrl ? (
        <div className="action-card-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
          {Array.from({ length: 2 }).map((_, i) => (
            <div key={i} className="card-elevated" style={{ height: 90, padding: 16 }}>
              <span className="skeleton-bar" style={{ width: "50%", height: 16, display: "inline-block" }} />
            </div>
          ))}
        </div>
      ) : null}

      {status === "error" ? (
        <div className="banner-message banner-message-danger">Unable to load modules.</div>
      ) : null}

      {fetchUrl && status === "idle" && modules.length === 0 ? (
        <EmptyState title="No modules" description="Modules will appear here when assigned." />
      ) : null}

      {hasData ? (
        <div className="action-card-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))" }}>
          {modules.map((mod, idx) => (
            <div key={mod._id ?? mod.title} className="card-elevated" style={{ padding: 18, animation: `fadeSlideIn 0.3s ease ${idx * 0.06}s both` }}>
              <div style={{ display: "flex", gap: 14, alignItems: "flex-start" }}>
                <span style={{ width: 40, height: 40, borderRadius: 10, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flexShrink: 0 }}>
                  <SchoolOutlined style={{ fontSize: 20 }} />
                </span>
                <div>
                  <strong style={{ fontSize: 15 }}>{mod.title}</strong>
                  <p style={{ margin: "4px 0 0", fontSize: 13, color: "var(--text-secondary)", lineHeight: 1.5 }}>{mod.description}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {!fetchUrl ? (
        <div className="empty-state-box">
          <SchoolOutlined style={{ fontSize: 48, opacity: 0.2 }} />
          <h3>{title}</h3>
          <p>{description}</p>
        </div>
      ) : null}
    </main>
  );
}
