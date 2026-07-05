"use client";

import { useEffect, useState } from "react";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import PeopleOutlined from "@mui/icons-material/PeopleOutlined";
import CardGiftcardOutlined from "@mui/icons-material/CardGiftcardOutlined";
import { toast } from "sonner";

export function ParticipantInvitePage() {
  const [code, setCode] = useState("");
  const [totalReferrals, setTotalReferrals] = useState(0);
  const [totalRewards, setTotalRewards] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    fetch("/api/participant/referral-code", { cache: "no-store" })
      .then((res) => { if (!res.ok) throw new Error("Failed to fetch"); return res.json(); })
      .then((data) => { if (!ignore) { setCode(data.code ?? ""); setTotalReferrals(data.totalReferrals ?? 0); setTotalRewards(data.totalRewards ?? 0); setLoading(false); } })
      .catch(() => { if (!ignore) setLoading(false); });
    return () => { ignore = true; };
  }, []);

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/register?ref=${code}` : "";

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast.success("Referral link copied!");
    } catch {
      toast.error("Failed to copy.");
    }
  }

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Refer & earn</p>
        <h1>Invite & Earn</h1>
        <p className="page-head-desc">Share your referral code and earn cash rewards when friends join Himstar.</p>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Referrals</span>
          <strong className="hero-stat-value" style={{ color: "#38b2f6" }}>{loading ? "..." : totalReferrals}</strong>
          <span className="hero-stat-detail">People you referred</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Rewards earned</span>
          <strong className="hero-stat-value" style={{ color: "#22c55e" }}>
            {loading ? "..." : `₹${totalRewards}`}
          </strong>
          <span className="hero-stat-detail">Credited to wallet</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Reward per referral</span>
          <strong className="hero-stat-value">₹100</strong>
          <span className="hero-stat-detail">On first enrollment</span>
        </article>
      </div>

      <section className="card-elevated" style={{ padding: 28, maxWidth: 600 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <span style={{ display: "grid", width: 44, height: 44, placeItems: "center", borderRadius: 12, background: "rgba(139,92,246,0.14)", color: "var(--primary-light)" }}>
            <PeopleOutlined />
          </span>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>Your referral code</h2>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>
              Share this link or code with friends
            </p>
          </div>
        </div>

        {loading ? (
          <div className="skeleton-bar" style={{ width: "60%", height: 48 }} />
        ) : code ? (
          <>
            <div style={{ display: "flex", gap: 12, alignItems: "center", marginBottom: 16 }}>
              <code style={{
                fontSize: 24, fontWeight: 900, letterSpacing: 4,
                background: "rgba(139,92,246,0.1)", padding: "12px 20px",
                borderRadius: "var(--radius-sm)", flex: 1, textAlign: "center",
              }}>{code}</code>
              <button className="btn-compact btn-compact-primary" type="button" onClick={handleCopy} style={{ minHeight: 48 }}>
                <ContentCopyOutlined style={{ fontSize: 18 }} />
              </button>
            </div>
            <div className="input-field" style={{ marginBottom: 12 }}>
              <label>Share link</label>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <input readOnly value={shareUrl} className="input-control" onClick={(e) => e.currentTarget.select()} />
                <button className="btn-compact" type="button" onClick={handleCopy}>
                  <ContentCopyOutlined style={{ fontSize: 16 }} />
                </button>
              </div>
            </div>
          </>
        ) : (
          <p className="mini-muted">Unable to generate referral code.</p>
        )}
      </section>

      {totalReferrals > 0 ? (
        <section className="card-elevated" style={{ padding: 24, marginTop: 20 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
            <CardGiftcardOutlined style={{ color: "var(--primary-light)" }} />
            <h2 style={{ margin: 0, fontSize: 16 }}>Referral History</h2>
          </div>
          <p className="mini-muted">{totalReferrals} friend{totalReferrals !== 1 ? "s" : ""} referred</p>
        </section>
      ) : null}
    </main>
  );
}
