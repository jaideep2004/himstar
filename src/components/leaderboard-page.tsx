"use client";

import { useEffect, useState } from "react";
import LeaderboardOutlined from "@mui/icons-material/LeaderboardOutlined";

type Contest = { _id?: string; title: string; slug: string };
type Round = { _id?: string; title: string; roundNumber: number };

type LeaderboardRow = {
  participantId: string;
  votes: number;
  voteScore: number;
  judgeScore: number;
  himstarScore: number;
  totalScore: number;
  rank: number;
  previousRank?: number;
};

function readLeaderboardQuery() {
  if (typeof window === "undefined") return { contestId: "", roundId: "" };
  const params = new URLSearchParams(window.location.search);
  return { contestId: params.get("contestId") ?? "", roundId: params.get("roundId") ?? "" };
}

function rankColor(rank: number): string {
  if (rank === 1) return "#ffd700";
  if (rank === 2) return "#c0c0c0";
  if (rank === 3) return "#cd7f32";
  return "var(--text-secondary)";
}

function movementIcon(row: LeaderboardRow) {
  if (!row.previousRank || row.previousRank === row.rank) return "";
  return row.previousRank > row.rank ? "\u25B2" : "\u25BC";
}

function movementClass(row: LeaderboardRow): string {
  if (!row.previousRank || row.previousRank === row.rank) return "";
  return row.previousRank > row.rank ? "rank-up" : "rank-down";
}

export function LeaderboardPage() {
  const [query] = useState(readLeaderboardQuery);
  const [contest, setContest] = useState<Contest | null>(null);
  const [round, setRound] = useState<Round | null>(null);
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "empty" | "error">("loading");
  const [liveMode, setLiveMode] = useState<"connecting" | "live" | "polling">("connecting");

  useEffect(() => {
    let ignore = false;
    async function load() {
      const contestsRes = await fetch("/api/contests", { cache: "no-store" });
      const contestsData = (await contestsRes.json()) as { contests?: Contest[] };
      const qContestId = query.contestId;
      const firstContest = contestsData.contests?.find((c) => c._id === qContestId) ?? contestsData.contests?.[0];
      if (!contestsRes.ok || !firstContest?._id) { setStatus(firstContest ? "error" : "empty"); return; }

      const detailRes = await fetch(`/api/contests/${firstContest.slug}`, { cache: "no-store" });
      const detailData = (await detailRes.json()) as { rounds?: Round[] };
      const qRoundId = query.roundId;
      const firstRound = detailData.rounds?.find((r) => r._id === qRoundId) ?? detailData.rounds?.[0];
      if (!detailRes.ok || !firstRound?._id) { setContest(firstContest); setStatus("empty"); return; }

      const lbRes = await fetch(`/api/leaderboard/${firstContest._id}/${firstRound._id}`, { cache: "no-store" });
      const lbData = (await lbRes.json()) as { leaderboard?: { rows?: LeaderboardRow[] } | null };
      if (ignore) return;
      if (!lbRes.ok) { setStatus("error"); return; }
      setContest(firstContest);
      setRound(firstRound);
      setRows(lbData.leaderboard?.rows ?? []);
      setStatus("idle");
    }
    void load();
    return () => { ignore = true; };
  }, [query.contestId, query.roundId]);

  useEffect(() => {
    if (!contest?._id || !round?._id) return;
    let ignore = false;
    const url = `/api/leaderboard/${contest._id}/${round._id}`;
    async function poll() {
      const res = await fetch(url, { cache: "no-store" });
      const data = (await res.json()) as { leaderboard?: { rows?: LeaderboardRow[] } | null };
      if (!ignore && res.ok) { setRows(data.leaderboard?.rows ?? []); setLiveMode("polling"); }
    }
    if (typeof EventSource === "undefined") {
      const interval = window.setInterval(() => void poll(), 3000);
      void poll();
      return () => { ignore = true; window.clearInterval(interval); };
    }
    let usePolling = false;
    const events = new EventSource(`${url}/stream`);
    events.addEventListener("leaderboard", (event) => {
      const data = JSON.parse((event as MessageEvent).data) as { leaderboard?: { rows?: LeaderboardRow[] } | null };
      if (!ignore) { setRows(data.leaderboard?.rows ?? []); setLiveMode("live"); }
    });
    events.onerror = () => {
      events.close();
      if (!ignore) { usePolling = true; setLiveMode("polling"); void poll(); }
    };
    const interval = window.setInterval(() => { if (usePolling) void poll(); }, 3000);
    return () => { ignore = true; events.close(); window.clearInterval(interval); };
  }, [contest?._id, round?._id]);

  return (
    <main className="ops-page">
      <div className="section-header" style={{ borderBottom: "1px solid var(--border)", paddingBottom: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flex: "0 0 44px" }}>
            <LeaderboardOutlined />
          </span>
          <div style={{ flex: 1 }}>
            <p style={{ fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--primary)", margin: 0 }}>Live rankings</p>
            <h1 style={{ fontSize: 28, margin: 0 }}>Leaderboard</h1>
            <p style={{ margin: "2px 0 0", color: "var(--text-secondary)", fontSize: 14 }}>
              {contest && round ? `${contest.title} - Round ${round.roundNumber}` : "Final rank uses live leaderboard snapshots from source collections."}
            </p>
          </div>
          <span className={`pill-soft ${liveMode === "live" ? "pill-soft-success" : liveMode === "polling" ? "pill-soft-warning" : "pill-soft-neutral"}`} style={{ fontSize: 12, animation: liveMode === "live" ? "pulse-dot 1.8s ease-in-out infinite" : "none" }}>
            {liveMode === "live" ? "Live" : liveMode === "polling" ? "Refreshing" : "Connecting"}
          </span>
        </div>
      </div>

      <div className="table-wrap" style={{ marginTop: 8 }}>
        <table className="table-inner leaderboard-table">
          <thead>
            <tr>
              <th style={{ width: 60 }}>Rank</th>
              <th>Participant</th>
              <th style={{ width: 80 }}>Votes</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {status !== "idle" || rows.length === 0 ? (
              <tr>
                <td style={{ textAlign: "center", color: "var(--text-muted)", fontSize: 24 }}>&mdash;</td>
                <td>
                  <strong>{status === "loading" ? "Loading rankings" : status === "error" ? "Unable to load rankings" : "No leaderboard snapshot yet"}</strong>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{status === "empty" ? "Votes or rounds required first" : ""}</div>
                </td>
                <td>&mdash;</td>
                <td>&mdash;</td>
              </tr>
            ) : null}
            {rows.map((row, idx) => (
              <tr key={row.participantId} className={`leaderboard-row ${movementClass(row)}`} style={{ animation: `fadeSlideIn 0.3s ease ${idx * 0.06}s both` }}>
                <td>
                  <strong style={{ color: rankColor(row.rank), fontSize: row.rank <= 3 ? 20 : 16 }}>
                    #{row.rank}
                  </strong>
                  {row.previousRank && row.previousRank !== row.rank ? (
                    <span style={{ fontSize: 11, marginLeft: 4, color: row.previousRank > row.rank ? "#22c55e" : "#ef4444" }}>
                      {movementIcon(row)}
                    </span>
                  ) : null}
                </td>
                <td>
                  <strong>{row.participantId}</strong>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{round?.title ?? "Round"}</div>
                </td>
                <td>{row.votes}</td>
                <td>
                  <strong>{row.totalScore.toFixed(1)}</strong>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    Public {row.voteScore.toFixed(1)} &middot; Judge {row.judgeScore.toFixed(1)} &middot; Himstar {row.himstarScore.toFixed(1)}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
