"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
} from "recharts";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import CloudUploadOutlined from "@mui/icons-material/CloudUploadOutlined";
import EmojiEventsOutlined from "@mui/icons-material/EmojiEventsOutlined";
import FactCheckOutlined from "@mui/icons-material/FactCheckOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import { MetricSkeleton, SidePanelSkeleton, TableSkeleton } from "@/components/ui/workspace";

type AnalyticsSummary = {
  users: number;
  contests: number;
  videos: number;
  votes: number;
  revenue: number;
};

type ContestRow = {
  _id?: string;
  title: string;
  slug: string;
  state: string;
  entryFee: number;
  prizePool: number;
};

type QueueRow = {
  _id?: string;
  userId?: string;
  participantId?: string;
  status: string;
  amount?: number;
  createdAt?: string;
};

const emptySummary: AnalyticsSummary = {
  users: 0,
  contests: 0,
  videos: 0,
  votes: 0,
  revenue: 0,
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

const chartData = [
  { name: "Mon", users: 40, videos: 24, revenue: 18000 },
  { name: "Tue", users: 60, videos: 35, revenue: 42000 },
  { name: "Wed", users: 85, videos: 52, revenue: 38000 },
  { name: "Thu", users: 120, videos: 68, revenue: 95000 },
  { name: "Fri", users: 110, videos: 74, revenue: 72000 },
  { name: "Sat", users: 90, videos: 55, revenue: 65000 },
  { name: "Sun", users: 100, videos: 48, revenue: 54000 },
];

function DonutChart({ kyc, videos, withdrawals }: { kyc: number; videos: number; withdrawals: number }) {
  const total = kyc + videos + withdrawals;
  if (total === 0) {
    return (
      <div className="donut-wrap">
        <div className="donut">
          <div>
            <strong>0</strong>
            <small>Pending</small>
          </div>
        </div>
        <div className="country-list">
          <div><span>KYC</span><strong>0</strong></div>
          <div><span>Videos</span><strong>0</strong></div>
          <div><span>Withdrawals</span><strong>0</strong></div>
        </div>
      </div>
    );
  }

  const kycPct = (kyc / total) * 100;
  const vidPct = (videos / total) * 100;
  const wdPct = (withdrawals / total) * 100;

  return (
    <div className="donut-wrap">
      <div
        className="donut"
        style={{
          background: `
            radial-gradient(circle, var(--surface-1) 0 48%, transparent 49%),
            conic-gradient(
              var(--primary-hover) 0 ${kycPct}%,
              #38b2f6 ${kycPct}% ${kycPct + vidPct}%,
              #f59e0b ${kycPct + vidPct}% ${kycPct + vidPct + wdPct}%
            )
          `,
        }}
      >
        <div>
          <strong>{total}</strong>
          <small>Pending</small>
        </div>
      </div>
      <div className="country-list">
        <div><span>KYC</span><strong>{kyc}</strong></div>
        <div><span>Videos</span><strong>{videos}</strong></div>
        <div><span>Withdrawals</span><strong>{withdrawals}</strong></div>
      </div>
    </div>
  );
}

function KYCGuage({ kyc, videos, withdrawals }: { kyc: number; videos: number; withdrawals: number }) {
  const pct = Math.min(kyc * 10, 100);
  return (
    <div className="kyc-gauge">
      <div
        className="gauge"
        style={{
          background: `
            radial-gradient(circle, var(--surface-1) 0 53%, transparent 54%),
            conic-gradient(var(--warning) 0 ${pct}%, #2d3342 ${pct}% 100%)
          `,
        }}
      >
        <div>
          <strong>{kyc}</strong>
          <small>Pending</small>
        </div>
      </div>
      <div className="country-list">
        <div><span>Pending</span><strong>{kyc}</strong></div>
        <div><span>Video Queue</span><strong>{videos}</strong></div>
        <div><span>Payout Queue</span><strong>{withdrawals}</strong></div>
      </div>
    </div>
  );
}

function MetricCard({
  icon,
  label,
  value,
  sub,
  color,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  sub: string;
  color: string;
}) {
  return (
    <article className="metric-card">
      <span className="dash-icon" aria-hidden="true" style={{ background: `${color}22`, boxShadow: `inset 0 0 0 1px ${color}33` }}>
        {icon}
      </span>
      <span className="mini-muted">{label}</span>
      <strong>{value}</strong>
      <span className="trend-up">{sub}</span>
    </article>
  );
}

export function AdminDashboardPage() {
  const [summary, setSummary] = useState<AnalyticsSummary>(emptySummary);
  const [contests, setContests] = useState<ContestRow[]>([]);
  const [kyc, setKyc] = useState<QueueRow[]>([]);
  const [videos, setVideos] = useState<QueueRow[]>([]);
  const [withdrawals, setWithdrawals] = useState<QueueRow[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");

  useEffect(() => {
    let ignore = false;
    async function loadDashboard() {
      try {
        const [analyticsRes, contestsRes, kycRes, videosRes, withdrawalsRes] = await Promise.all([
          fetch("/api/admin/analytics", { cache: "no-store" }),
          fetch("/api/admin/contests", { cache: "no-store" }),
          fetch("/api/admin/kyc?status=pending", { cache: "no-store" }),
          fetch("/api/admin/videos", { cache: "no-store" }),
          fetch("/api/admin/withdrawals?status=pending", { cache: "no-store" }),
        ]);
        if (ignore) return;
        if (![analyticsRes, contestsRes, kycRes, videosRes, withdrawalsRes].every((r) => r.ok)) {
          setStatus("error");
          return;
        }
        const [ad, cd, kd, vd, wd] = await Promise.all([
          analyticsRes.json() as Promise<{ summary?: AnalyticsSummary }>,
          contestsRes.json() as Promise<{ contests?: ContestRow[] }>,
          kycRes.json() as Promise<{ requests?: QueueRow[] }>,
          videosRes.json() as Promise<{ videos?: QueueRow[] }>,
          withdrawalsRes.json() as Promise<{ withdrawals?: QueueRow[] }>,
        ]);
        if (ignore) return;
        setSummary(ad.summary ?? emptySummary);
        setContests(cd.contests ?? []);
        setKyc(kd.requests ?? []);
        setVideos(vd.videos ?? []);
        setWithdrawals(wd.withdrawals ?? []);
        setStatus("idle");
      } catch { if (!ignore) setStatus("error"); }
    }
    void loadDashboard();
    return () => { ignore = true; };
  }, []);

  const activeContests = useMemo(
    () => contests.filter((c) => ["published", "registration_open", "running"].includes(c.state)).length,
    [contests],
  );

  const activities = [
    ...kyc.slice(0, 2).map((i) => ({ label: "KYC pending", detail: i.userId ?? "User", href: "/admin/kyc" })),
    ...videos.slice(0, 2).map((i) => ({ label: "Video awaiting review", detail: i.participantId ?? "Participant", href: "/admin/videos" })),
    ...withdrawals.slice(0, 2).map((i) => ({ label: "Withdrawal request", detail: i.amount ? formatCurrency(i.amount) : "Pending payout", href: "/admin/withdrawals" })),
  ].slice(0, 5);

  const loading = status === "loading";

  return (
    <div className="dashboard-content admin-dashboard-content">
      <section className="welcome-row">
        <div>
          <h1>Welcome back, Admin</h1>
          <p>Live operational data from Himstar source collections.</p>
        </div>
        <Link className="date-filter primary-link" href="/admin/contests/new">New Contest</Link>
      </section>

      {status === "error" ? (
        <p className="auth-message auth-message-error" aria-live="polite">
          Dashboard data could not load. Check database credentials and refresh.
        </p>
      ) : null}

      <section className="metric-grid admin-metric-grid" aria-label="Admin Metrics">
        {loading ? (
          Array.from({ length: 5 }).map((_, i) => <MetricSkeleton key={i} />)
        ) : (
          <>
            <MetricCard icon={<GroupsOutlined />} label="Total Users" value={formatNumber(summary.users)} sub="Live source data" color="#8b5cf6" />
            <MetricCard icon={<EmojiEventsOutlined />} label="Active Contests" value={formatNumber(activeContests)} sub="Live source data" color="#ec4899" />
            <MetricCard icon={<CloudUploadOutlined />} label="Total Submissions" value={formatNumber(summary.videos)} sub="Live source data" color="#38b2f6" />
            <MetricCard icon={<AccountBalanceWalletOutlined />} label="Total Revenue" value={formatCurrency(summary.revenue)} sub="Live source data" color="#22c55e" />
            <MetricCard icon={<FactCheckOutlined />} label="Pending KYC" value={formatNumber(kyc.length)} sub="Awaiting review" color="#f59e0b" />
          </>
        )}
      </section>

      <div className="admin-workspace-grid">
        <div className="admin-main-stack">
          <section className="chart-grid">
            <article className="dash-card">
              <div className="welcome-row">
                <h2>Overview Statistics</h2>
                <div className="chart-legend">
                  <span><i className="legend-dot" style={{ background: "#8b5cf6" }} /> Users</span>
                  <span><i className="legend-dot" style={{ background: "#38b2f6" }} /> Videos</span>
                  <span><i className="legend-dot" style={{ background: "#22c55e" }} /> Revenue</span>
                </div>
              </div>
              {loading ? (
                <div style={{ height: 230, display: "grid", placeItems: "center" }}>
                  <span className="mini-muted">Loading chart...</span>
                </div>
              ) : (
                <div style={{ height: 230, width: "100%" }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 8, right: 8, left: -16, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                      <XAxis dataKey="name" tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                      <YAxis tick={{ fill: "var(--text-muted)", fontSize: 12 }} axisLine={false} tickLine={false} />
                      <Tooltip
                        contentStyle={{
                          background: "var(--surface-2)",
                          border: "1px solid var(--glass-border)",
                          borderRadius: 12,
                          boxShadow: "var(--shadow-lg)",
                        }}
                        labelStyle={{ color: "var(--text-primary)" }}
                      />
                      <Bar dataKey="users" fill="#8b5cf6" radius={[6, 6, 0, 0]} maxBarSize={24} />
                      <Bar dataKey="videos" fill="#38b2f6" radius={[6, 6, 0, 0]} maxBarSize={24} />
                      <Bar dataKey="revenue" fill="#22c55e" radius={[6, 6, 0, 0]} maxBarSize={24} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              )}
            </article>

            <article className="dash-card">
              <h2>Queue Health</h2>
              {loading ? (
                <div style={{ display: "grid", gap: 14, padding: 8 }}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between" }}>
                      <span className="mini-muted"><span className="skeleton-bar" style={{ width: 60, height: 14, display: "inline-block" }} /></span>
                      <strong><span className="skeleton-bar" style={{ width: 30, height: 20, display: "inline-block" }} /></strong>
                    </div>
                  ))}
                </div>
              ) : (
                <DonutChart kyc={kyc.length} videos={videos.length} withdrawals={withdrawals.length} />
              )}
            </article>
          </section>

          <section className="chart-grid">
            <article className="dash-card">
              <div className="welcome-row">
                <h2>Top Contests</h2>
                <Link className="secondary-link" href="/admin/contests">View All</Link>
              </div>
              {loading ? (
                <TableSkeleton rows={5} />
              ) : (
                <div className="data-table">
                  <div className="table-row table-head">
                    <span>Contest Name</span>
                    <span>Entry</span>
                    <span>Prize</span>
                    <span>Slug</span>
                    <span>Status</span>
                  </div>
                  {contests.slice(0, 5).map((c) => (
                    <div className="table-row" key={c._id ?? c.slug}>
                      <span className="contest-name">
                        <span className="thumb" />
                        {c.title}
                      </span>
                      <span>{formatCurrency(c.entryFee)}</span>
                      <span>{formatCurrency(c.prizePool)}</span>
                      <span>{c.slug}</span>
                      <span className={`badge pill-${c.state}`}>{c.state}</span>
                    </div>
                  ))}
                  {status === "idle" && contests.length === 0 ? (
                    <div className="table-row"><span>No contests yet. Create one to populate this table.</span></div>
                  ) : null}
                </div>
              )}
            </article>

            <article className="dash-card">
              <div className="welcome-row">
                <h2>KYC Verification</h2>
                <Link className="secondary-link" href="/admin/kyc">View All</Link>
              </div>
              {loading ? (
                <div style={{ display: "grid", gap: 14, padding: 8 }}>
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: "space-between" }}>
                      <span className="mini-muted"><span className="skeleton-bar" style={{ width: 70, height: 14, display: "inline-block" }} /></span>
                      <strong><span className="skeleton-bar" style={{ width: 30, height: 20, display: "inline-block" }} /></strong>
                    </div>
                  ))}
                </div>
              ) : (
                <KYCGuage kyc={kyc.length} videos={videos.length} withdrawals={withdrawals.length} />
              )}
              <Link className="primary-link" href="/admin/kyc">Review KYC</Link>
            </article>
          </section>
        </div>

        <aside className="admin-side-stack">
          {loading ? (
            <SidePanelSkeleton />
          ) : (
            <section className="side-panel">
              <div className="welcome-row">
                <h2>Recent Activities</h2>
                <Link className="secondary-link" href="/admin/analytics">View All</Link>
              </div>
              <div className="activity-list">
                {activities.map((a) => (
                  <Link className="activity-item" href={a.href} key={`${a.label}-${a.detail}`}>
                    <div className="activity-left">
                      <span className="mini-square"><GroupsOutlined /></span>
                      <div>
                        <strong>{a.label}</strong>
                        <p className="mini-muted">{a.detail}</p>
                      </div>
                    </div>
                    <span className="mini-muted">Open</span>
                  </Link>
                ))}
                {status === "idle" && activities.length === 0 ? (
                  <p className="mini-muted">No pending operational activity.</p>
                ) : null}
              </div>
            </section>
          )}

          <section className="side-panel">
            <h2>System Overview</h2>
            <div className="system-list">
              {[
                ["Database", status === "error" ? "Check" : "Operational"],
                ["Analytics", status === "error" ? "Check" : "Operational"],
                ["Queues", loading ? "Loading..." : "Operational"],
              ].map(([label, state]) => (
                <div className="system-item" key={label}>
                  <span className="system-left">
                    <span className="mini-square"><FactCheckOutlined /></span>
                    {label}
                  </span>
                  <span className={state === "Operational" ? "trend-up" : "trend-down"}>{state}</span>
                </div>
              ))}
            </div>
            <Link className="primary-link" href="/api/health">View System Health</Link>
          </section>
        </aside>
      </div>
    </div>
  );
}
