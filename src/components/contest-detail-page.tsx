"use client";

/* eslint-disable @next/next/no-img-element */
import { usePathname } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import CalendarMonthOutlined from "@mui/icons-material/CalendarMonthOutlined";
import LocalFireDepartmentOutlined from "@mui/icons-material/LocalFireDepartmentOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";
import PeopleOutlined from "@mui/icons-material/PeopleOutlined";
import { toast } from "sonner";
import {
  DataPanel,
  EmptyState,
  StatusPill,
} from "@/components/ui/workspace";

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
  registrationStart?: string;
  registrationEnd?: string;
  contestStart?: string;
  contestEnd?: string;
};

type Round = {
  _id?: string;
  title: string;
  roundNumber: number;
  state: string;
  voteWeight: number;
  judgeWeight: number;
  himstarVoteWeight?: number;
  eliminationRule?: { type: string; value?: number };
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function ContestDetailPage() {
  const pathname = usePathname();
  const slug = useMemo(() => pathname.split("/").filter(Boolean).at(-1) ?? "", [pathname]);
  const [contest, setContest] = useState<Contest | null>(null);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error" | "saving">("loading");
  const [message, setMessage] = useState("");
  const scriptLoaded = useRef(false);

  useEffect(() => {
    let ignore = false;
    async function load() {
      const res = await fetch(`/api/contests/${slug}`, { cache: "no-store" });
      const data = (await res.json()) as { contest?: Contest | null; rounds?: Round[] };
      if (ignore) return;
      if (!res.ok || !data.contest) { setStatus("error"); toast.error("Contest was not found."); return; }
      setContest(data.contest);
      setRounds(data.rounds ?? []);
      setStatus("idle");
    }
    void load();
    return () => { ignore = true; };
  }, [slug]);

  async function enroll() {
    try {
      if (!contest) return;
      setStatus("saving");
      setMessage("");
      const res = await fetch(`/api/contests/${contest.slug}/enroll/order`, { method: "POST" });
    const data = (await res.json()) as { error?: string; paymentRequired?: boolean; orderId?: string; enrollmentId?: string; amount?: number };
    if (!res.ok) { setStatus("idle"); setMessage(data.error ?? "Enrollment failed."); toast.error(data.error ?? "Enrollment failed."); return; }

    if (!data.paymentRequired) {
      setStatus("idle");
      const msg = `Enrollment complete! You are now registered for ${contest?.title ?? "the contest"}.`;
      setMessage(msg);
      toast.success(msg);
      return;
    }

    const keyId = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    if (!keyId) {
      setStatus("idle");
      setMessage("Payment gateway not configured. Contact support.");
      toast.error("Payment gateway not configured.");
      return;
    }

    if (!scriptLoaded.current) {
      await new Promise<void>((resolve, reject) => {
        const s = document.createElement("script");
        s.src = "https://checkout.razorpay.com/v1/checkout.js";
        s.onload = () => resolve();
        s.onerror = () => reject(new Error("Failed to load Razorpay checkout script."));
        document.body.appendChild(s);
      });
      scriptLoaded.current = true;
    }

    const RazorpayCtor = (window as { Razorpay?: new (opts: Record<string, unknown>) => { open: () => void } }).Razorpay;
    if (!RazorpayCtor) {
      setStatus("idle");
      setMessage("Payment gateway unavailable. Please try again.");
      toast.error("Payment gateway unavailable.");
      return;
    }

    const rzp = new RazorpayCtor({
      key: keyId,
      amount: (data.amount ?? contest.entryFee) * 100,
      currency: "INR",
      name: "Himstar",
      description: `Enrollment: ${contest.title}`,
      order_id: data.orderId,
      handler: async (response: { razorpay_payment_id?: string; razorpay_order_id?: string; razorpay_signature?: string }) => {
        if (response?.razorpay_order_id && data.orderId) {
          const confirmRes = await fetch(`/api/contests/${contest.slug}/enroll/confirm`, {
            method: "POST",
            headers: { "content-type": "application/json" },
            body: JSON.stringify({ orderId: response.razorpay_order_id }),
          });
          if (!confirmRes.ok) {
            const errData = (await confirmRes.json()) as { error?: string };
            setMessage(errData.error ?? "Payment confirmed but enrollment failed. Contact support.");
            toast.error("Enrollment confirmation failed. Contact support.");
            return;
          }
        }
        setStatus("idle");
        setMessage("Payment successful. You are enrolled!");
        toast.success("Enrolled successfully!");
      },
      modal: {
        ondismiss: () => {
          setStatus("idle");
          setMessage("Payment cancelled. Enrollment incomplete.");
          toast.warning("Payment cancelled.");
        },
      },
      prefill: { contact: "", email: "" },
      theme: { color: "#7c3aed" },
    });

    rzp.open();
    } catch (err) {
      setStatus("idle");
      const msg = err instanceof Error ? err.message : "Network error. Please try again.";
      setMessage(msg);
      toast.error(msg);
    }
  }

  const bannerUrl = contest?.bannerUrl ?? contest?.heroImageUrl;

  return (
    <main className="ops-page">
      {/* Full-width hero banner */}
      <div style={{ position: "relative", borderRadius: 16, overflow: "hidden", marginBottom: 28, minHeight: 260, background: "linear-gradient(135deg, #1e1b4b 0%, #0f172a 100%)" }}>
        {bannerUrl ? (
          <img src={bannerUrl} alt="" style={{ position: "absolute", inset: 0, width: "100%", height: "100%", objectFit: "cover" }} />
        ) : null}
        <div style={{
          position: "relative", zIndex: 1,
          background: bannerUrl ? "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)" : "none",
          padding: "40px 32px 28px",
          display: "flex", flexDirection: "column", justifyContent: "flex-end", minHeight: 260,
        }}>
          <div style={{ display: "flex", gap: 8, marginBottom: 12 }}>
            <span className="pill-soft pill-soft-primary" style={{ fontSize: 12 }}>
              {contest?.state?.replaceAll("_", " ") ?? (status === "loading" ? "loading" : "unknown")}
            </span>
            <span className="pill-soft pill-soft-success" style={{ fontSize: 12 }}>
              <LocalFireDepartmentOutlined style={{ fontSize: 13 }} /> {formatCurrency(contest?.prizePool ?? 0)} prize
            </span>
          </div>
          <h1 style={{ fontSize: 32, margin: "0 0 6px", color: "#fff", textShadow: "0 2px 8px rgba(0,0,0,0.4)" }}>
            {contest?.title ?? (status === "loading" ? "Loading contest..." : "Contest unavailable")}
          </h1>
          <p style={{ margin: 0, color: "rgba(255,255,255,0.8)", fontSize: 15, maxWidth: 600, lineHeight: 1.5 }}>
            {contest?.description ?? (status === "loading" ? "Fetching contest details..." : "Contest was not found.")}
          </p>
          <div style={{ display: "flex", gap: 20, marginTop: 14, fontSize: 13, color: "rgba(255,255,255,0.7)" }}>
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}><PeopleOutlined style={{ fontSize: 16 }} /> Entry {formatCurrency(contest?.entryFee ?? 0)}</span>
            <span style={{ display: "flex", alignItems: "center", gap: 5 }}><CalendarMonthOutlined style={{ fontSize: 16 }} /> {contest?.contestStart ? new Date(contest.contestStart).toLocaleDateString() : "TBD"}</span>
          </div>
          <div style={{ marginTop: 16, display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
            <button className="btn-compact btn-compact-primary" type="button" onClick={() => void enroll()}
              disabled={!contest || status === "saving" || contest?.state !== "registration_open"}
              style={{ fontSize: 14, minHeight: 40, padding: "0 20px" }}>
              {status === "saving" ? "Enrolling..." : contest?.state === "registration_open" ? "Enroll now" : "Enroll"}
            </button>
            {contest && contest.state !== "registration_open" ? (
              <span className="pill-soft pill-soft-neutral" style={{ fontSize: 12 }}>
                <LockOutlined style={{ fontSize: 14 }} /> {contest.state.replaceAll("_", " ")}
              </span>
            ) : null}
          </div>
        </div>
      </div>

      {message ? (
        <div className={`banner-message ${message.includes("failed") || message.includes("required") ? "banner-message-error" : "banner-message-success"}`} style={{ marginBottom: 20 }}>
          {message}
        </div>
      ) : null}

      {/* Stats row */}
      {contest ? (
        <div className="hero-stats-row" style={{ marginBottom: 28 }}>
          <article className="hero-stat card-elevated">
            <span className="hero-stat-label">Entry fee</span>
            <strong className="hero-stat-value" style={{ color: "#38b2f6" }}>{formatCurrency(contest.entryFee)}</strong>
            <span className="hero-stat-detail">Registration cost</span>
          </article>
          <article className="hero-stat card-elevated">
            <span className="hero-stat-label">Prize pool</span>
            <strong className="hero-stat-value" style={{ color: "#22c55e" }}>{formatCurrency(contest.prizePool)}</strong>
            <span className="hero-stat-detail">Winners share</span>
          </article>
          <article className="hero-stat card-elevated">
            <span className="hero-stat-label">Rounds</span>
            <strong className="hero-stat-value">{rounds.length}</strong>
            <span className="hero-stat-detail">Competition stages</span>
          </article>
          <article className="hero-stat card-elevated">
            <span className="hero-stat-label">Status</span>
            <div className="hero-stat-value" style={{ fontSize: 16, display: "flex", alignItems: "center", gap: 6 }}>
              <span className={`pill-soft ${contest.state === "registration_open" ? "pill-soft-success" : contest.state === "running" ? "pill-soft-warning" : "pill-soft-neutral"}`}>
                {contest.state.replaceAll("_", " ")}
              </span>
            </div>
            <span className="hero-stat-detail">Current state</span>
          </article>
        </div>
      ) : null}

      {/* Rounds timeline */}
      {status === "idle" ? (
        <DataPanel title="Rounds timeline" description="Each round shows voting, judge, Himstar weight and elimination rule.">
          {rounds.length === 0 ? (
            <EmptyState title="No rounds configured" description="Admin must add rounds before submissions and voting can work." />
          ) : null}
          <div className="table-wrap">
            <table className="table-inner">
              <thead>
                <tr><th>Round</th><th>Status</th><th>Weights</th><th>Elimination</th></tr>
              </thead>
              <tbody>
                {rounds.map((round, idx) => (
                  <tr key={round._id ?? round.title} style={{ animation: `fadeSlideIn 0.3s ease ${idx * 0.05}s both` }}>
                    <td>
                      <strong>{round.title}</strong>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Round {round.roundNumber}</div>
                    </td>
                    <td><StatusPill value={round.state} /></td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                      Public {round.voteWeight}% / Judge {round.judgeWeight}% / Himstar {round.himstarVoteWeight ?? 0}%
                    </td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                      {round.eliminationRule?.type ?? "manual"} {round.eliminationRule?.value ?? ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataPanel>
      ) : null}
    </main>
  );
}
