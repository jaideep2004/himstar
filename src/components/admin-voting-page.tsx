"use client";

import { useEffect, useMemo, useState } from "react";

type RoundStats = {
  contestId: string;
  roundId: string;
  totalVotes: number;
  uniqueVoters: number;
  totalScore: number;
  lastVoteAt?: string;
  contestTitle?: string | null;
  roundTitle?: string | null;
};

type LeaderboardSnapshot = {
  _id?: string;
  contestId: string;
  roundId: string;
  rows: unknown[];
  createdAt?: string;
  contestTitle?: string | null;
  roundTitle?: string | null;
};

export function AdminVotingPage() {
  const [roundStats, setRoundStats] = useState<RoundStats[]>([]);
  const [leaderboards, setLeaderboards] = useState<LeaderboardSnapshot[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/voting", { cache: "no-store" });
        const data = (await res.json()) as {
          roundStats?: RoundStats[]; leaderboards?: LeaderboardSnapshot[]; error?: string;
        };
        if (ignore) return;
        if (!res.ok) { setStatus("error"); setMessage(data.error ?? "Failed to load voting data."); return; }
        setRoundStats(data.roundStats ?? []);
        setLeaderboards(data.leaderboards ?? []);
        setStatus("idle");
      } catch { if (!ignore) { setStatus("error"); setMessage("Failed to load voting data."); } }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  const totals = useMemo(() => ({
    votes: roundStats.reduce((s, r) => s + r.totalVotes, 0),
    voters: roundStats.reduce((s, r) => s + r.uniqueVoters, 0),
    snapshots: leaderboards.length,
  }), [roundStats, leaderboards]);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Voting</p>
        <h1>Voting Overview</h1>
        <p className="page-head-desc">Real-time vote summaries across contests and rounds with leaderboard snapshot history.</p>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Total Votes</span>
          <strong className="hero-stat-value">{totals.votes}</strong>
          <span className="hero-stat-detail">Across all rounds</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Unique Voters</span>
          <strong className="hero-stat-value">{totals.voters}</strong>
          <span className="hero-stat-detail">Distinct participants</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Snapshots</span>
          <strong className="hero-stat-value">{totals.snapshots}</strong>
          <span className="hero-stat-detail">Leaderboard archives</span>
        </article>
      </div>

      <div style={{ display: "grid", gap: 28 }}>
        <div className="table-wrap">
          <table className="table-inner">
            <thead><tr><th>Round</th><th>Votes</th><th>Voters</th><th>Last vote</th></tr></thead>
            <tbody>
              {status === "loading" ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    <td><span className="skeleton-bar" style={{ width: "50%", height: 16, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 30, height: 16, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 30, height: 16, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 80, height: 14, display: "inline-block" }} /></td>
                  </tr>
                ))
              ) : null}
              {status === "error" ? <tr><td colSpan={4} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>{message}</td></tr> : null}
              {status === "idle" && roundStats.length === 0 ? <tr><td colSpan={4} style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No votes recorded yet.</td></tr> : null}
              {roundStats.map((row, idx) => (
                <tr key={`${row.contestId}-${row.roundId}`} style={{ animation: `fadeSlideIn 0.2s ease ${idx * 0.04}s both` }}>
                  <td>
                    <strong>{row.roundTitle ?? `Round ${row.roundId?.slice(-6) ?? "?"}`}</strong>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{row.contestTitle ?? row.contestId?.slice(-6) ?? "?"}</div>
                  </td>
                  <td>{row.totalVotes}</td>
                  <td>{row.uniqueVoters}</td>
                  <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{row.lastVoteAt ? new Date(row.lastVoteAt).toLocaleString() : "-"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="table-wrap">
          <table className="table-inner">
            <thead><tr><th>Snapshot</th><th>Rows</th><th>Freshness</th></tr></thead>
            <tbody>
              {leaderboards.length === 0 ? <tr><td colSpan={3} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>No leaderboard snapshots found.</td></tr> : null}
              {leaderboards.map((snap, idx) => (
                <tr key={snap._id ?? `${snap.contestId}-${snap.roundId}`} style={{ animation: `fadeSlideIn 0.2s ease ${idx * 0.04}s both` }}>
                  <td>
                    <strong>{snap.roundTitle ?? `Round ${snap.roundId?.slice(-6) ?? "?"}`}</strong>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{snap.contestTitle ?? snap.contestId?.slice(-6) ?? "?"}</div>
                  </td>
                  <td>{snap.rows.length}</td>
                  <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{snap.createdAt ? new Date(snap.createdAt).toLocaleString() : "N/A"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
