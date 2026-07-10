"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type Enrollment = {
  _id?: string;
  contestId: string;
  paymentId?: string;
  status: string;
  joinedAt?: string;
  createdAt?: string;
  contestTitle?: string | null;
};

function statusPillClass(s: string): string {
  if (s === "active" || s === "completed") return "pill-soft-success";
  if (s === "pending" || s === "awaiting_payment") return "pill-soft-warning";
  if (s === "cancelled" || s === "rejected") return "pill-soft-danger";
  return "pill-soft-neutral";
}

export function PaymentFlowPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");

  useEffect(() => {
    let ignore = false;
    async function loadEnrollments() {
      const response = await fetch("/api/participant/enrollments", { cache: "no-store" });
      const data = (await response.json()) as { enrollments?: Enrollment[] };
      if (ignore) return;
      if (!response.ok) { setStatus("error"); return; }
      setEnrollments(data.enrollments ?? []);
      setStatus("idle");
    }
    void loadEnrollments();
    return () => { ignore = true; };
  }, []);

  return (
    <main className="ops-page">
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p className="page-head-eyebrow">Enrollments</p>
          <h1>Enrollment Checkout</h1>
          <p className="page-head-desc">Registered contests and payment-backed enrollments are loaded from participant source records.</p>
        </div>
        <Link className="btn-compact btn-compact-primary" href="/participant/contests" style={{ fontSize: 13 }}>Browse Contests</Link>
      </div>

      <div className="table-wrap">
        <table className="table-inner">
          <thead><tr><th>Contest</th><th>Status</th><th>Payment</th><th>Joined</th></tr></thead>
          <tbody>
            {status !== "idle" || enrollments.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>
                {status === "loading" ? "Loading enrollments..." : status === "error" ? "Unable to load enrollments." : "No enrollments yet."}
              </td></tr>
            ) : null}
            {enrollments.map((enrollment, idx) => (
              <tr key={enrollment._id ?? `${enrollment.contestId}-${enrollment.createdAt}`} style={{ animation: `fadeSlideIn 0.25s ease ${idx * 0.04}s both` }}>
                <td><strong>{enrollment.contestTitle ?? enrollment.contestId}</strong></td>
                <td><span className={`pill-soft ${statusPillClass(enrollment.status)}`}>{enrollment.status === "registered" ? "Enrolled" : enrollment.status}</span></td>
                <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{enrollment.paymentId ? "Paid" : <span style={{ color: "var(--text-muted)" }}>Free</span>}</td>
                <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{enrollment.joinedAt ? new Date(enrollment.joinedAt).toLocaleDateString() : "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
