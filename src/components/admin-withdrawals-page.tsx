"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ConfirmDialog,
  DataPanel,
} from "@/components/ui/workspace";

type WithdrawalRow = {
  _id?: string;
  userId: string;
  walletId: string;
  amount: number;
  method: "bank" | "upi";
  destination: string;
  status: "pending" | "approved" | "rejected";
  createdAt?: string;
};

function rowId(row: WithdrawalRow) {
  return typeof row._id === "string" ? row._id : "";
}

function statusPillClass(s: string): string {
  const map: Record<string, string> = { approved: "pill-soft-success", pending: "pill-soft-warning", rejected: "pill-soft-danger" };
  return map[s] ?? "pill-soft-neutral";
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function AdminWithdrawalsPage() {
  const [withdrawals, setWithdrawals] = useState<WithdrawalRow[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("loading");
  const [message, setMessage] = useState("");
  const [pendingReview, setPendingReview] = useState<{ id: string; action: "approved" | "rejected" } | null>(null);

  async function loadWithdrawals() {
    setStatus("loading");
    try {
      const response = await fetch("/api/admin/withdrawals", { cache: "no-store" });
      const data = (await response.json()) as { withdrawals?: WithdrawalRow[]; error?: string };
      if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load withdrawals."); return; }
      setWithdrawals(data.withdrawals ?? []);
      setStatus("idle");
    } catch { setStatus("error"); setMessage("Unable to load withdrawals."); }
  }

  async function review(id: string, nextStatus: "approved" | "rejected") {
    setMessage("");
    try {
      const response = await fetch(`/api/admin/withdrawals/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          remarks: nextStatus === "approved" ? "Approved from payout desk." : "Rejected from payout desk.",
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) { setMessage(data.error ?? "Withdrawal review failed."); toast.error(data.error ?? "Withdrawal review failed."); return; }
      toast.success(`Withdrawal ${nextStatus}.`);
      await loadWithdrawals();
    } catch { setMessage("Withdrawal review failed."); toast.error("Withdrawal review failed."); }
  }

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const response = await fetch("/api/admin/withdrawals", { cache: "no-store" });
        const data = (await response.json()) as { withdrawals?: WithdrawalRow[]; error?: string };
        if (ignore) return;
        if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load withdrawals."); return; }
        setWithdrawals(data.withdrawals ?? []);
        setStatus("idle");
      } catch { if (!ignore) { setStatus("error"); setMessage("Unable to load withdrawals."); } }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  const totals = useMemo(() => ({
    pending: withdrawals.filter((w) => w.status === "pending").length,
    approved: withdrawals.filter((w) => w.status === "approved").length,
    amount: withdrawals.reduce((s, w) => s + w.amount, 0),
  }), [withdrawals]);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Payout desk</p>
        <h1>Withdrawals</h1>
        <p className="page-head-desc">Admin approvals update withdrawal state and preserve wallet ledger history.</p>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Pending</span>
          <strong className="hero-stat-value" style={{ color: "#eab308" }}>{totals.pending}</strong>
          <span className="hero-stat-detail">Awaiting review</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Approved</span>
          <strong className="hero-stat-value" style={{ color: "#22c55e" }}>{totals.approved}</strong>
          <span className="hero-stat-detail">Processed</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Total amount</span>
          <strong className="hero-stat-value">{formatCurrency(totals.amount)}</strong>
          <span className="hero-stat-detail">All withdrawals</span>
        </article>
      </div>

      <DataPanel title="Withdrawal requests" description="Approve or reject each payout request.">
        <div className="table-wrap">
          <table className="table-inner">
            <thead>
              <tr>
                <th>User</th>
                <th>Amount</th>
                <th>Method</th>
                <th>Destination</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {status === "loading" ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <tr key={i}>
                    <td><span className="skeleton-bar" style={{ width: "50%", height: 16, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 60, height: 16, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 40, height: 16, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 80, height: 14, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 60, height: 22, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 80, height: 30, display: "inline-block" }} /></td>
                  </tr>
                ))
              ) : null}
              {status === "idle" && withdrawals.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No withdrawals found.</td></tr>
              ) : null}
              {withdrawals.map((withdrawal) => {
                const id = rowId(withdrawal);
                return (
                  <tr key={id || `${withdrawal.userId}-${withdrawal.amount}`}>
                    <td>
                      <strong>{withdrawal.userId}</strong>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{withdrawal.walletId}</div>
                    </td>
                    <td>{formatCurrency(withdrawal.amount)}</td>
                    <td><span className="pill-soft pill-soft-neutral">{withdrawal.method.toUpperCase()}</span></td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)", fontFamily: "monospace" }}>{withdrawal.destination}</td>
                    <td><span className={`pill-soft ${statusPillClass(withdrawal.status)}`}>{withdrawal.status}</span></td>
                    <td>
                      {withdrawal.status === "pending" ? (
                        <div style={{ display: "flex", gap: 6 }}>
                          <button className="btn-compact btn-compact-primary" type="button" onClick={() => setPendingReview({ id, action: "approved" })}>Approve</button>
                          <button className="btn-compact btn-compact-danger" type="button" onClick={() => setPendingReview({ id, action: "rejected" })}>Reject</button>
                        </div>
                      ) : <span style={{ fontSize: 13, color: "var(--text-muted)" }}>Done</span>}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {message && status === "error" ? <div className="banner-message banner-message-danger" style={{ marginTop: 12 }}>{message}</div> : null}
      </DataPanel>

      <ConfirmDialog
        open={Boolean(pendingReview)}
        title={pendingReview?.action === "approved" ? "Approve withdrawal?" : "Reject withdrawal?"}
        description={pendingReview?.action === "approved" ? "Funds will be released to the user." : "Withdrawal will be cancelled. Funds stay in the wallet."}
        confirmLabel={pendingReview?.action === "approved" ? "Approve" : "Reject"}
        tone={pendingReview?.action === "rejected" ? "danger" : "default"}
        onCancel={() => setPendingReview(null)}
        onConfirm={() => {
          if (!pendingReview) return;
          void review(pendingReview.id, pendingReview.action);
          setPendingReview(null);
        }}
      />
    </main>
  );
}
