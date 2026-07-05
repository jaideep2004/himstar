"use client";

import { useEffect, useState } from "react";
import LockOutlined from "@mui/icons-material/LockOutlined";

type Achievement = {
  key: string;
  title: string;
  description: string;
  icon: string;
  unlocked: boolean;
  unlockedAt: string | null;
};

export function ParticipantAchievementsPage() {
  const [achievements, setAchievements] = useState<Achievement[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    fetch("/api/participant/achievements", { cache: "no-store" })
      .then((res) => { if (!res.ok) throw new Error("Failed to fetch"); return res.json(); })
      .then((data) => { if (!ignore) { setAchievements(data.achievements ?? []); setLoading(false); } })
      .catch(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, []);

  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Progress</p>
        <h1>Achievements</h1>
        <p className="page-head-desc">Unlock achievements by enrolling, voting, winning, and completing KYC.</p>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Unlocked</span>
          <strong className="hero-stat-value" style={{ color: "#22c55e" }}>{unlocked.length}/{achievements.length}</strong>
          <span className="hero-stat-detail">Achievements earned</span>
        </article>
      </div>

      {loading ? (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="skeleton-bar" style={{ height: 120 }} />
          ))}
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 16 }}>
          {[...unlocked, ...locked].map((ach) => (
            <div key={ach.key} className="card-elevated" style={{
              padding: 20, textAlign: "center",
              opacity: ach.unlocked ? 1 : 0.5,
            }}>
              <div style={{ fontSize: 36, marginBottom: 8 }}>{ach.unlocked ? ach.icon : <LockOutlined style={{ fontSize: 36, color: "var(--text-muted)" }} />}</div>
              <h3 style={{ margin: "0 0 4px", fontSize: 15 }}>{ach.title}</h3>
              <p className="mini-muted" style={{ fontSize: 12, margin: 0 }}>{ach.description}</p>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
