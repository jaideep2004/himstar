"use client";

import { useEffect, useMemo, useState } from "react";

type Transaction = {
  _id?: string;
  userId: string;
  contestId?: string;
  provider: string;
  providerOrderId: string;
  amount: number;
  currency: "INR";
  status: "created" | "authorized" | "captured" | "failed" | "refunded";
  webhookVerified: boolean;
  createdAt?: string;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function statusPillClass(s: string): string {
  const map: Record<string, string> = { captured: "pill-soft-success", authorized: "pill-soft-warning", created: "pill-soft-neutral", failed: "pill-soft-danger", refunded: "pill-soft-info" };
  return map[s] ?? "pill-soft-neutral";
}

export function AdminTransactionsPage() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/transactions", { cache: "no-store" });
        const data = (await res.json()) as { transactions?: Transaction[]; error?: string };
        if (ignore) return;
        if (!res.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load transactions."); return; }
        setTransactions(data.transactions ?? []);
        setStatus("idle");
      } catch { if (!ignore) { setStatus("error"); setMessage("Unable to load transactions."); } }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  const totals = useMemo(() => ({
    gross: transactions.reduce((s, t) => s + t.amount, 0),
    captured: transactions.filter((t) => t.status === "captured").length,
    failed: transactions.filter((t) => t.status === "failed").length,
  }), [transactions]);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Finance</p>
        <h1>Transactions</h1>
        <p className="page-head-desc">Payment order, capture, webhook, and enrollment revenue visibility.</p>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Gross value</span>
          <strong className="hero-stat-value" style={{ color: "#22c55e" }}>{formatCurrency(totals.gross)}</strong>
          <span className="hero-stat-detail">All transactions</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Captured</span>
          <strong className="hero-stat-value" style={{ color: "#38b2f6" }}>{totals.captured}</strong>
          <span className="hero-stat-detail">Successful payments</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Failed</span>
          <strong className="hero-stat-value" style={{ color: "#ef4444" }}>{totals.failed}</strong>
          <span className="hero-stat-detail">Declined orders</span>
        </article>
      </div>

      <div className="table-wrap">
        <table className="table-inner">
          <thead>
            <tr><th>Order</th><th>Status</th><th>Amount</th><th>Source</th></tr>
          </thead>
          <tbody>
            {status === "loading" ? (
              Array.from({ length: 4 }).map((_, i) => (
                <tr key={i}>
                  <td><span className="skeleton-bar" style={{ width: "50%", height: 16, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: 60, height: 22, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: 50, height: 16, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: "40%", height: 14, display: "inline-block" }} /></td>
                </tr>
              ))
            ) : null}
            {status === "error" ? <tr><td colSpan={4} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>{message}</td></tr> : null}
            {status === "idle" && transactions.length === 0 ? <tr><td colSpan={4} style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No transactions found.</td></tr> : null}
            {transactions.map((t) => (
              <tr key={t._id ?? t.providerOrderId}>
                <td>
                  <strong>{t.providerOrderId}</strong>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{t.createdAt ? new Date(t.createdAt).toLocaleString() : "Created"}</div>
                </td>
                <td><span className={`pill-soft ${statusPillClass(t.status)}`}>{t.status}</span></td>
                <td>{formatCurrency(t.amount)}</td>
                <td>
                  <strong>{t.provider}</strong>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>
                    {t.webhookVerified ? "Webhook verified" : "Webhook pending"} &middot; {t.contestId ?? "No contest"}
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
