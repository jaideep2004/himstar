"use client";

import { useEffect, useState } from "react";
import BarChartOutlined from "@mui/icons-material/BarChartOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import HowToVoteOutlined from "@mui/icons-material/HowToVoteOutlined";
import VerifiedUserOutlined from "@mui/icons-material/VerifiedUserOutlined";
import TrendingUpOutlined from "@mui/icons-material/TrendingUpOutlined";
import VideoLibraryOutlined from "@mui/icons-material/VideoLibraryOutlined";
import { MetricSkeleton } from "@/components/ui/workspace";

type AnalyticsSummary = {
  users: number;
  contests: number;
  videos: number;
  votes: number;
  revenue: number;
  kycPending: number;
  kycApproved: number;
  kycRejected: number;
};

const emptySummary: AnalyticsSummary = {
  users: 0,
  contests: 0,
  videos: 0,
  votes: 0,
  revenue: 0,
  kycPending: 0,
  kycApproved: 0,
  kycRejected: 0,
};

function formatNumber(value: number) {
  return new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(value);
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

const metrics = [
  { key: "users" as const, icon: <GroupsOutlined />, label: "Users", color: "#8b5cf6", fmt: (v: number) => formatNumber(v), detail: "Registered accounts" },
  { key: "contests" as const, icon: <BarChartOutlined />, label: "Contests", color: "#ec4899", fmt: (v: number) => formatNumber(v), detail: "Contest records" },
  { key: "videos" as const, icon: <VideoLibraryOutlined />, label: "Videos", color: "#38b2f6", fmt: (v: number) => formatNumber(v), detail: "Submitted entries" },
  { key: "kycApproved" as const, icon: <VerifiedUserOutlined />, label: "KYC Approved", color: "#22c55e", fmt: (v: number) => formatNumber(v), detail: "Verified identities" },
  { key: "votes" as const, icon: <HowToVoteOutlined />, label: "Votes", color: "#f59e0b", fmt: (v: number) => formatNumber(v), detail: "Vote records" },
  { key: "revenue" as const, icon: <TrendingUpOutlined />, label: "Revenue", color: "#22c55e", fmt: (v: number) => formatCurrency(v), detail: "Captured transactions" },
];

export function AdminAnalyticsPage() {
  const [summary, setSummary] = useState<AnalyticsSummary>(emptySummary);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/analytics", { cache: "no-store" });
        const data = (await res.json()) as { summary?: AnalyticsSummary };
        if (ignore) return;
        if (!res.ok) { setStatus("error"); return; }
        setSummary(data.summary ?? emptySummary);
        setStatus("idle");
      } catch { if (!ignore) setStatus("error"); }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Analytics</p>
        <h1>Reports</h1>
        <p className="page-head-desc">Revenue, registrations, videos, votes, and contest health from source collections.</p>
      </div>

      {status === "error" ? (
        <p className="auth-message auth-message-error" style={{ marginBottom: 18 }}>
          Unable to load analytics. Check database connection.
        </p>
      ) : null}

      <div className="hero-stats-row">
        {status === "loading" ? (
          Array.from({ length: 6 }).map((_, i) => <MetricSkeleton key={i} />)
        ) : (
          metrics.map((m) => (
            <article className="hero-stat card-elevated" key={m.label}>
              <span className="hero-stat-label">{m.label}</span>
              <strong className="hero-stat-value" style={{ color: m.color }}>{m.fmt(summary[m.key])}</strong>
              <span className="hero-stat-detail">{m.detail}</span>
            </article>
          ))
        )}
      </div>

      {status === "idle" && (
        <section className="dash-card card-accent-top">
          <div className="section-header">
            <div>
              <h2>Platform Summary</h2>
              <p>Aggregated from source collections</p>
            </div>
          </div>
          <div className="detail-grid">
            <div className="detail-item">
              <dt>Total Users</dt>
              <dd>{formatNumber(summary.users)}</dd>
            </div>
            <div className="detail-item">
              <dt>Total Contests</dt>
              <dd>{formatNumber(summary.contests)}</dd>
            </div>
            <div className="detail-item">
              <dt>Video Submissions</dt>
              <dd>{formatNumber(summary.videos)}</dd>
            </div>
            <div className="detail-item">
              <dt>Votes Cast</dt>
              <dd>{formatNumber(summary.votes)}</dd>
            </div>
            <div className="detail-item">
              <dt>Total Revenue</dt>
              <dd>{formatCurrency(summary.revenue)}</dd>
            </div>
            <div className="detail-item">
              <dt>KYC Pending</dt>
              <dd>{formatNumber(summary.kycPending)}</dd>
            </div>
            <div className="detail-item">
              <dt>KYC Approved</dt>
              <dd>{formatNumber(summary.kycApproved)}</dd>
            </div>
            <div className="detail-item">
              <dt>KYC Rejected</dt>
              <dd>{formatNumber(summary.kycRejected)}</dd>
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
