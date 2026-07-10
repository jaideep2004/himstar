"use client";

import Link from "next/link";
import { useEffect, useState, type CSSProperties } from "react";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import CardGiftcardOutlined from "@mui/icons-material/CardGiftcardOutlined";
import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import EmojiEventsOutlined from "@mui/icons-material/EmojiEventsOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import HelpOutlineOutlined from "@mui/icons-material/HelpOutlineOutlined";
import HowToVoteOutlined from "@mui/icons-material/HowToVoteOutlined";
import InfoOutlined from "@mui/icons-material/InfoOutlined";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";
import StarOutlineOutlined from "@mui/icons-material/StarOutlineOutlined";
import UploadFileOutlined from "@mui/icons-material/UploadFileOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import { toast } from "sonner";
import { SkeletonBar } from "@/components/ui/workspace";

type User = {
  name?: string;
  email?: string;
  kycStatus?: string;
};

type Contest = {
  _id?: string;
  title: string;
  slug: string;
  description: string;
  state: string;
  contestEnd?: string;
  bannerUrl?: string;
  heroImageUrl?: string;
};

type Enrollment = {
  _id?: string;
  contestId: string;
  status: string;
};

type Wallet = {
  availableBalance: number;
  pendingBalance: number;
};

const actions = [
  [<EmojiEventsOutlined key="explore" />, "Explore Contests", "/participant/contests"],
  [<UploadFileOutlined key="submit" />, "Submit Entry", "/participant/videos"],
  [<HowToVoteOutlined key="vote" />, "Vote Now", "/participant/vote"],
  [<HelpOutlineOutlined key="quiz" />, "Quiz Arena", "/participant/quiz"],
  [<CardGiftcardOutlined key="refer" />, "Refer & Earn", "/participant/invite"],
  [<AccountBalanceWalletOutlined key="wallet" />, "View Wallet", "/participant/wallet"],
];

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function daysUntil(value?: string) {
  if (!value) return "-";
  const diff = new Date(value).getTime() - Date.now();
  return String(Math.max(0, Math.ceil(diff / 86_400_000))).padStart(2, "0");
}

function kycBadge(status?: string) {
  switch (status) {
    case "approved": return { label: "KYC Approved", cls: "pill-soft-success", icon: <CheckCircleOutlineOutlined /> };
    case "pending": return { label: "KYC Pending", cls: "pill-soft-warning", icon: <WarningAmberOutlined /> };
    case "rejected": return { label: "KYC Rejected", cls: "pill-soft-danger", icon: <WarningAmberOutlined /> };
    case "resubmission_required": return { label: "KYC Action Needed", cls: "pill-soft-warning", icon: <WarningAmberOutlined /> };
    default: return { label: "KYC Not Submitted", cls: "pill-soft-neutral", icon: <InfoOutlined /> };
  }
}

export function ParticipantDashboardPage() {
  const [user, setUser] = useState<User | null>(null);
  const [contests, setContests] = useState<Contest[]>([]);
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [loading, setLoading] = useState(true);
  const [rank, setRank] = useState<number | null>(null);
  const [streak, setStreak] = useState(0);

  useEffect(() => {
    let ignore = false;
    async function loadDashboard() {
      const [userResponse, contestsResponse, enrollmentsResponse, walletResponse, rankResponse, streakResponse] = await Promise.all([
        fetch("/api/auth/me", { cache: "no-store" }),
        fetch("/api/contests", { cache: "no-store" }),
        fetch("/api/participant/enrollments", { cache: "no-store" }),
        fetch("/api/wallet", { cache: "no-store" }),
        fetch("/api/participant/rank", { cache: "no-store" }),
        fetch("/api/participant/streak", { cache: "no-store" }),
      ]);
      if (ignore) return;
      if (userResponse.ok) { const d = (await userResponse.json()) as { user?: User | null }; setUser(d.user ?? null); }
      if (contestsResponse.ok) { const d = (await contestsResponse.json()) as { contests?: Contest[] }; setContests(d.contests ?? []); }
      if (enrollmentsResponse.ok) { const d = (await enrollmentsResponse.json()) as { enrollments?: Enrollment[] }; setEnrollments(d.enrollments ?? []); }
      if (walletResponse.ok) { const d = (await walletResponse.json()) as { wallet?: Wallet | null }; setWallet(d.wallet ?? null); }
      if (rankResponse.ok) { const d = (await rankResponse.json()) as { rank?: number | null }; setRank(d.rank ?? null); }
      if (streakResponse.ok) { const d = (await streakResponse.json()) as { currentStreak?: number }; setStreak(d.currentStreak ?? 0); }
      if (!ignore) setLoading(false);
    }
    loadDashboard().catch(() => { if (!ignore) { setLoading(false); toast.error("Failed to load dashboard data."); } });
    return () => { ignore = true; };
  }, []);

  const name = user?.name ?? "Talent";
  const initials = name.slice(0, 2).toUpperCase();
  const walletTotal = (wallet?.availableBalance ?? 0) + (wallet?.pendingBalance ?? 0);
  const activeContests = contests.filter((c) => ["published", "registration_open", "running"].includes(c.state));
  const featuredContest = activeContests[0] ?? contests[0];
  const score = Math.min(1000, enrollments.length * 100 + (user?.kycStatus === "approved" ? 200 : 0));
  const liveContests = activeContests.slice(0, 3);
  const deadlines = activeContests.slice(0, 3);
  const kyc = kycBadge(user?.kycStatus);
  const journey = [
    [<GroupsOutlined key="profile" />, "Profile Created", true, ""],
    [<ShieldOutlined key="kyc" />, "KYC Verified", user?.kycStatus === "approved", user?.kycStatus === "rejected" ? "Rejected" : user?.kycStatus === "pending" ? "Pending" : ""],
    [<EmojiEventsOutlined key="joined" />, "Joined Contest", enrollments.length > 0, ""],
    [<UploadFileOutlined key="entry" />, "Entry Submitted", false, ""],
    [<StarOutlineOutlined key="vote" />, "Voting Active", activeContests.length > 0, ""],
    [<CardGiftcardOutlined key="result" />, "Results", false, ""],
  ];
  const scores = [
    [<ShieldOutlined key="score" />, "Himstar Score", String(score), "/1000", "Calculated from source records"],
    [<GroupsOutlined key="joined" />, "Contests Joined", String(enrollments.length), "", "Total participations"],
    [<EmojiEventsOutlined key="wins" />, "Wins", "0", "", "No result records yet"],
    [<AccountBalanceWalletOutlined key="wallet" />, "Wallet Balance", formatCurrency(walletTotal), "", `Withdrawable ${formatCurrency(wallet?.availableBalance ?? 0)}`],
    [<GroupsOutlined key="fans" />, "Fans", "0", "", "Follower data not recorded yet"],
  ];

  if (loading) {
    return (
      <div className="dashboard-content user-content">
        <div className="user-main-stack">
          <section className="user-hero">
            <div className="profile-ring"><span className="avatar"><SkeletonBar width="44px" height={44} /></span></div>
            <div style={{ display: "grid", gap: 8 }}><SkeletonBar width="260px" height={30} /><SkeletonBar width="180px" height={16} /></div>
            <article className="rank-card glass-card" style={{ display: "grid", gap: 8 }}><SkeletonBar width="80px" height={14} /><SkeletonBar width="60px" height={34} /><SkeletonBar width="140px" height={14} /></article>
          </section>
          <section className="score-strip glass-card" style={{ display: "grid", gridTemplateColumns: "repeat(5,1fr)", gap: 1, padding: 24 }}>
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} style={{ display: "grid", gap: 8, padding: "0 18px" }}><SkeletonBar width="30px" height={22} /><SkeletonBar width="100px" height={14} /><SkeletonBar width="80px" height={28} /><SkeletonBar width="120px" height={12} /></div>
            ))}
          </section>
        </div>
        <aside className="user-side-stack" style={{ display: "grid", gap: 18 }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <section className="side-panel" key={i} style={{ display: "grid", gap: 12 }}><SkeletonBar width="140px" height={18} /><SkeletonBar width="100px" height={34} /><SkeletonBar width="100%" height={44} /></section>
          ))}
        </aside>
      </div>
    );
  }

  return (
    <div className="dashboard-content user-content">
      <div className="user-main-stack">
        {/* KYC status banner */}
        {user?.kycStatus && user.kycStatus !== "approved" ? (
          <div className={`banner-message ${user.kycStatus === "rejected" ? "banner-message-error" : user.kycStatus === "pending" ? "banner-message-warning" : "banner-message-info"}`} style={{ marginBottom: 4 }}>
            {kyc.icon}
            <div style={{ flex: 1 }}>
              <strong style={{ fontSize: 14 }}>{kyc.label}</strong>
              <span style={{ fontSize: 13, marginLeft: 8, opacity: 0.85 }}>
                {user.kycStatus === "not_submitted" ? "Complete KYC to enroll in contests." : user.kycStatus === "rejected" ? "Your KYC was rejected. Please resubmit." : "KYC is under review."}
              </span>
            </div>
            <Link className="btn-compact" href="/participant/kyc" style={{ flexShrink: 0, minHeight: 36, fontSize: 13 }}>
              {user.kycStatus === "not_submitted" ? "Submit KYC" : "View KYC"}
            </Link>
          </div>
        ) : null}

        <section className="user-hero">
          <div className="profile-ring"><span className="avatar">{initials}</span></div>
          <div>
            <h1>Good Evening, {name}</h1>
            <p>You&apos;re on fire. Keep participating and shine brighter.</p>
            <div style={{ display: "flex", gap: 8, marginTop: 8, flexWrap: "wrap" }}>
              <span className={`pill-soft ${kyc.cls}`} style={{ fontSize: 12 }}>{kyc.icon} {kyc.label}</span>
              {enrollments.length > 0 ? (
                <span className="pill-soft pill-soft-success" style={{ fontSize: 12 }}>
                  <EmojiEventsOutlined style={{ fontSize: 14 }} /> {enrollments.length} Contest{(enrollments.length > 1 ? "s" : "")} Joined
                </span>
              ) : null}
              {activeContests.length > 0 ? (
                <span className="pill-soft pill-soft-info" style={{ fontSize: 12 }}>
                  <StarOutlineOutlined style={{ fontSize: 14 }} /> {activeContests.length} Active
                </span>
              ) : null}
            </div>
          </div>
          <article className="rank-card glass-card">
            <p className="mini-muted">Current Rank</p>
            <strong>{rank ? `#${rank}` : "-"}</strong>
            <p className="trend-up">{rank ? "Across enrolled contests" : enrollments.length > 0 ? "No leaderboard data yet" : "No enrollments"}</p>
          </article>
        </section>

        <section className="score-strip glass-card" aria-label="Participant Summary">
          {scores.map(([icon, label, value, suffix, detail], index) => (
            <article className="score-item" key={String(label)}>
              <span className="dash-icon" aria-hidden="true">{icon}</span>
              <p className="mini-muted">{label}</p>
              <strong>{value} <small>{suffix}</small></strong>
              {index === 0 ? <div className="progress-bar" style={{ "--value": `${Math.min(100, score / 10)}%` } as CSSProperties}><span /></div> : null}
              <p className={String(detail).includes("Withdrawable") ? "trend-up" : "mini-muted"}>{detail}</p>
            </article>
          ))}
        </section>

        <section className="dash-card">
          <h2>Quick Actions</h2>
          <div className="quick-grid">
            {actions.map(([icon, label, href]) => (
              <Link className="dash-action" href={String(href)} key={String(label)}>
                <span aria-hidden="true">{icon}</span>
                <span>{label}</span>
              </Link>
            ))}
          </div>
        </section>

        <section className="dash-card">
          <h2>Your Journey</h2>
          <div className="journey-line">
            {journey.map(([icon, label, done, note]) => (
              <div className="journey-step" key={String(label)}>
                <span className="journey-icon" aria-hidden="true" style={done ? { borderColor: "var(--success)", boxShadow: "0 0 20px rgba(34,197,94,0.3)" } : {}}>{icon}</span>
                <strong>{label}</strong>
                <p className={done ? "trend-up" : "mini-muted"}>
                  {done ? <CheckCircleOutlineOutlined fontSize="inherit" /> : null} {done ? "Completed" : note || "Pending"}
                </p>
              </div>
            ))}
          </div>
        </section>

        <section className="contest-row-grid">
          <article className="dash-card">
            <h2>Continue Your Journey</h2>
            <div className="continue-card">
              <div className="contest-poster" style={featuredContest?.bannerUrl || featuredContest?.heroImageUrl ? { backgroundImage: `url(${featuredContest.bannerUrl ?? featuredContest.heroImageUrl})` } : undefined} />
              <div>
                <span className="badge">{featuredContest?.state ?? "Empty"}</span>
                <h3>{featuredContest?.title ?? "No active contest"}</h3>
                <p>{featuredContest?.description ?? "Create and publish contests from admin to start user journeys."}</p>
                <Link className="primary-link" href={featuredContest ? `/participant/contests/${featuredContest.slug}` : "/participant/contests"}>Continue</Link>
              </div>
            </div>
          </article>

          <article className="dash-card">
            <div className="welcome-row">
              <h2>Live Contests</h2>
              <Link className="ghost-link" href="/participant/contests">View All</Link>
            </div>
            <div className="live-contests">
              {liveContests.length === 0 ? (
                <article className="live-card glass-card">
                  <span className="badge">Empty</span>
                  <h3>No live contests</h3>
                  <p className="mini-muted">Publish contests from admin.</p>
                  <strong>-</strong>
                  <small>Source data</small>
                </article>
              ) : null}
              {liveContests.map((contest, index) => (
                <article className="live-card glass-card" key={contest._id ?? contest.slug} style={{ "--tone": index % 2 === 0 ? "linear-gradient(145deg, #2b0f45, #111827)" : "linear-gradient(145deg, #102f3b, #111827)" } as CSSProperties}>
                  <span className="badge">{contest.state}</span>
                  <h3>{contest.title}</h3>
                  <p className="mini-muted">Ends in</p>
                  <strong>{daysUntil(contest.contestEnd)} days</strong>
                  <small>Contest source</small>
                </article>
              ))}
            </div>
          </article>
        </section>

        <section className="cta-band glass-card" style={{ display: "flex", alignItems: "center", gap: 20, padding: 24, flexWrap: "wrap" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/images/bharatsetu.png" alt="" className="app-logo-mark" style={{ width: 30, height: 30 }} />
          <div style={{ flex: 1, minWidth: 200 }}>
            <h2 style={{ margin: 0 }}>You&apos;re <span className="gradient-text">Amazing</span></h2>
            <p style={{ margin: "4px 0 0", color: "var(--text-secondary)" }}>Keep participating in more contests, earn rewards, and become a Himstar.</p>
          </div>
          <Link className="primary-link" href="/participant/contests" style={{ flexShrink: 0 }}>Explore Contests</Link>
        </section>
      </div>

      <aside className="user-side-stack">
        <section className="side-panel">
          <div className="welcome-row">
            <h2>Wallet Overview</h2>
            <Link className="ghost-link" href="/participant/wallet">View All</Link>
          </div>
          <p className="mini-muted">Total Balance</p>
          <div className="wallet-amount">{formatCurrency(walletTotal)}</div>
          <div className="wallet-split">
            <div><p className="mini-muted">Withdrawable</p><strong className="trend-up">{formatCurrency(wallet?.availableBalance ?? 0)}</strong></div>
            <div><p className="mini-muted">Pending</p><strong className="trend-down">{formatCurrency(wallet?.pendingBalance ?? 0)}</strong></div>
          </div>
          <Link className="primary-link" href="/participant/wallet">Withdraw Funds</Link>
        </section>

        <section className="side-panel">
          <h2>Upcoming Deadlines</h2>
          <div className="deadline-list">
            {deadlines.length === 0 ? (
              <div className="deadline-item">
                <div className="deadline-left"><span className="mini-square"><StarOutlineOutlined /></span><div><strong>No deadlines</strong><p className="mini-muted">No active contest dates.</p></div></div>
                <strong className="gradient-text">-</strong>
              </div>
            ) : null}
            {deadlines.map((contest) => (
              <div className="deadline-item" key={contest._id ?? contest.slug}>
                <div className="deadline-left"><span className="mini-square"><StarOutlineOutlined /></span><div><strong>{contest.title}</strong><p className="mini-muted">Contest ends</p></div></div>
                <strong className="gradient-text">{daysUntil(contest.contestEnd)}<small>Days Left</small></strong>
              </div>
            ))}
          </div>
          <Link className="ghost-link" href="/participant/contests">View All Deadlines</Link>
        </section>

        <section className="side-panel">
          <h2>Enrolled Contests</h2>
          <div className="activity-list">
            {enrollments.length === 0 ? (
              <div className="activity-item">
                <div className="activity-left"><span className="avatar" style={{ width: 36, height: 36, fontSize: 13 }}>{initials}</span><p>No enrollments yet. Explore contests to join.</p></div>
              </div>
            ) : (
              enrollments.slice(0, 5).map((enr) => {
                const c = contests.find((c) => c._id === enr.contestId);
                return (
                  <div className="activity-item" key={enr._id}>
                    <div className="activity-left">
                      <span className="mini-square" style={{ width: 36, height: 36 }}><EmojiEventsOutlined /></span>
                      <div>
                        <strong style={{ fontSize: 14 }}>{c?.title ?? "Contest enrolled"}</strong>
                        <p className="mini-muted" style={{ margin: 0, fontSize: 12 }}>{c ? `Status: ${enr.status}` : "Status: enrolled"}</p>
                      </div>
                    </div>
                    <span className={`pill-soft ${enr.status === "registered" ? "pill-soft-success" : "pill-soft-warning"}`} style={{ fontSize: 11 }}>{enr.status}</span>
                  </div>
                );
              })
            )}
          </div>
        </section>

        <section className="side-panel">
          <div className="welcome-row">
            <h2>Daily Streak</h2>
            <strong className={streak > 0 ? "trend-up" : "trend-down"}>{streak}</strong>
          </div>
          <p className="mini-muted">{streak > 0 ? `${streak} day${streak > 1 ? "s" : ""} in a row` : "Start your streak by visiting daily"}</p>
          <div className="streak-row">
            {["M", "T", "W", "T", "F", "S", "S"].map((day, index) => (
              <div className={`streak-day${index < streak ? " streak-day-active" : ""}`} key={`${day}-${index}`}><span>·</span>{day}</div>
            ))}
          </div>
        </section>
      </aside>
    </div>
  );
}
