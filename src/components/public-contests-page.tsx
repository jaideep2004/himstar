"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import EmojiEventsOutlined from "@mui/icons-material/EmojiEventsOutlined";
import LocalFireDepartmentOutlined from "@mui/icons-material/LocalFireDepartmentOutlined";
import PeopleOutlined from "@mui/icons-material/PeopleOutlined";

type Contest = {
  _id?: string;
  title: string;
  slug: string;
  description: string;
  state: string;
  entryFee: number;
  prizePool: number;
  bannerUrl?: string;
  heroImageUrl?: string;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function PublicContestsPage() {
  const pathname = usePathname();
  const [contests, setContests] = useState<Contest[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const contestRoot = pathname.startsWith("/participant") ? "/participant/contests" : "/contests";

  useEffect(() => {
    let ignore = false;
    async function load() {
      const res = await fetch("/api/contests", { cache: "no-store" });
      const data = (await res.json()) as { contests?: Contest[] };
      if (ignore) return;
      if (!res.ok) { setStatus("error"); return; }
      setContests(data.contests ?? []);
      setStatus("idle");
    }
    void load();
    return () => { ignore = true; };
  }, []);

  return (
    <main className="ops-page">
      <div className="page-head" style={{ marginBottom: 32 }}>
        <p className="page-head-eyebrow">Open competitions</p>
        <h1 style={{ fontSize: 32 }}>Compete on Himstar</h1>
        <p className="page-head-desc" style={{ fontSize: 15 }}>Browse contests, check eligibility, inspect rounds, and enroll after KYC and payment validation.</p>
      </div>

      {status === "loading" ? (
        <div className="action-card-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))" }}>
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="card-elevated" style={{ height: 320, padding: 0, overflow: "hidden" }}>
              <div className="skeleton-bar" style={{ width: "100%", height: 160, display: "block" }} />
              <div style={{ padding: 16, display: "grid", gap: 10 }}>
                <span className="skeleton-bar" style={{ width: "40%", height: 22, display: "inline-block" }} />
                <span className="skeleton-bar" style={{ width: "70%", height: 16, display: "inline-block" }} />
                <span className="skeleton-bar" style={{ width: "50%", height: 16, display: "inline-block" }} />
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {status === "error" ? (
        <div className="banner-message banner-message-error">Unable to load contests. Check database connection and refresh.</div>
      ) : null}

      {status === "idle" && contests.length === 0 ? (
        <div className="empty-state-box">
          <div className="empty-state-box-icon"><EmojiEventsOutlined /></div>
          <h3>No live contests yet</h3>
          <p>Admins can create and publish contests from the admin dashboard.</p>
        </div>
      ) : null}

      <div className="action-card-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(340px, 1fr))" }}>
        {contests.map((contest, idx) => (
          <Link
            className="card-elevated contest-explore-card"
            href={`${contestRoot}/${contest.slug}`}
            key={contest._id ?? contest.slug}
            style={{
              padding: 0, overflow: "hidden", display: "grid", gridTemplateRows: "160px 1fr",
              textDecoration: "none", animation: `fadeSlideIn 0.4s ease ${idx * 0.08}s both`,
            }}
          >
            <div style={{ position: "relative", overflow: "hidden", background: "var(--surface-secondary)" }}>
              {contest.bannerUrl || contest.heroImageUrl ? (
                <img
                  src={contest.bannerUrl ?? contest.heroImageUrl}
                  alt=""
                  style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.4s ease" }}
                  className="contest-explore-banner"
                />
              ) : (
                <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center", color: "var(--text-muted)" }}>
                  <EmojiEventsOutlined style={{ fontSize: 48, opacity: 0.2 }} />
                </div>
              )}
              <div style={{ position: "absolute", top: 10, left: 10, display: "flex", gap: 6 }}>
                <span className="pill-soft pill-soft-primary">{contest.state.replaceAll("_", " ")}</span>
              </div>
              {contest.prizePool > 0 ? (
                <div style={{ position: "absolute", bottom: 10, right: 10 }}>
                  <span className="pill-soft pill-soft-success" style={{ fontSize: 13, fontWeight: 900 }}>
                    <LocalFireDepartmentOutlined style={{ fontSize: 14 }} /> Prize {formatCurrency(contest.prizePool)}
                  </span>
                </div>
              ) : null}
            </div>
            <div style={{ padding: "14px 18px 18px", display: "grid", gap: 6 }}>
              <h2 style={{ fontSize: 20, margin: 0, color: "var(--text-primary)" }}>{contest.title}</h2>
              <p style={{ margin: 0, fontSize: 14, color: "var(--text-secondary)", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                {contest.description}
              </p>
              <div style={{ display: "flex", gap: 12, marginTop: 6, fontSize: 13, color: "var(--text-muted)" }}>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <PeopleOutlined style={{ fontSize: 16 }} /> Entry {formatCurrency(contest.entryFee)}
                </span>
                <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                  <EmojiEventsOutlined style={{ fontSize: 16 }} /> {formatCurrency(contest.prizePool)} prize
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </main>
  );
}
