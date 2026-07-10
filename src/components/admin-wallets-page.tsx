"use client";

import { useEffect, useMemo, useState } from "react";
import { DataPanel } from "@/components/ui/workspace";

type Wallet = {
  _id?: string;
  userId: string;
  availableBalance: number;
  pendingBalance: number;
  updatedAt?: string;
};

type Withdrawal = {
  _id?: string;
  userId: string;
  amount: number;
  method: "bank" | "upi";
  status: "pending" | "approved" | "rejected";
  createdAt?: string;
};

type LedgerEntry = {
  _id?: string;
  userId?: string;
  type?: string;
  amount?: number;
  direction?: "credit" | "debit";
  createdAt?: string;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function directionPillClass(d?: string): string {
  return d === "credit" ? "pill-soft-success" : d === "debit" ? "pill-soft-danger" : "pill-soft-neutral";
}

export function AdminWalletsPage() {
  const [wallets, setWallets] = useState<Wallet[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);
  const [ledger, setLedger] = useState<LedgerEntry[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const response = await fetch("/api/admin/wallets", { cache: "no-store" });
        const data = (await response.json()) as { wallets?: Wallet[]; withdrawals?: Withdrawal[]; ledger?: LedgerEntry[]; error?: string };
        if (ignore) return;
        if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load wallets."); return; }
        setWallets(data.wallets ?? []);
        setWithdrawals(data.withdrawals ?? []);
        setLedger(data.ledger ?? []);
        setStatus("idle");
      } catch { if (!ignore) { setStatus("error"); setMessage("Unable to load wallets."); } }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  const totals = useMemo(() => ({
    available: wallets.reduce((s, w) => s + w.availableBalance, 0),
    pending: wallets.reduce((s, w) => s + w.pendingBalance, 0),
    pendingWithdrawals: withdrawals.filter((w) => w.status === "pending").length,
  }), [wallets, withdrawals]);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Finance</p>
        <h1>Wallet Operations</h1>
        <p className="page-head-desc">Balances, withdrawals, and ledger movement in one finance view.</p>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Available</span>
          <strong className="hero-stat-value" style={{ color: "#22c55e" }}>{formatCurrency(totals.available)}</strong>
          <span className="hero-stat-detail">Total across wallets</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Pending</span>
          <strong className="hero-stat-value" style={{ color: "#eab308" }}>{formatCurrency(totals.pending)}</strong>
          <span className="hero-stat-detail">Reserved funds</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Pending withdrawals</span>
          <strong className="hero-stat-value" style={{ color: "#f97316" }}>{totals.pendingWithdrawals}</strong>
          <span className="hero-stat-detail">Awaiting approval</span>
        </article>
      </div>

      <div className="action-card-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <DataPanel title="Wallets" description="Per-user balance snapshot.">
          <div className="table-wrap">
            <table className="table-inner">
              <thead>
                <tr><th>User</th><th>Available</th><th>Pending</th><th>Updated</th></tr>
              </thead>
              <tbody>
                {status === "loading" ? (
                  Array.from({ length: 3 }).map((_, i) => (
                    <tr key={i}>
                      <td><span className="skeleton-bar" style={{ width: "50%", height: 16, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: 60, height: 16, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: 60, height: 16, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: 80, height: 14, display: "inline-block" }} /></td>
                    </tr>
                  ))
                ) : null}
                {wallets.length === 0 && status === "idle" ? <tr><td colSpan={4} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>No wallets found.</td></tr> : null}
                {wallets.map((wallet) => (
                  <tr key={wallet._id ?? wallet.userId}>
                    <td><strong>{wallet.userId}</strong></td>
                    <td>{formatCurrency(wallet.availableBalance)}</td>
                    <td>{formatCurrency(wallet.pendingBalance)}</td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{wallet.updatedAt ? new Date(wallet.updatedAt).toLocaleString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataPanel>

        <DataPanel title="Ledger" description="Recent 20 entries.">
          <div className="table-wrap">
            <table className="table-inner">
              <thead>
                <tr><th>Type</th><th>Direction</th><th>Amount</th><th>Date</th></tr>
              </thead>
              <tbody>
                {ledger.length === 0 ? <tr><td colSpan={4} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>No ledger entries.</td></tr> : null}
                {ledger.slice(0, 20).map((entry) => (
                  <tr key={entry._id ?? `${entry.userId}-${entry.createdAt}`}>
                    <td><strong>{entry.type ?? "Entry"}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>{entry.userId ?? "-"}</div></td>
                    <td><span className={`pill-soft ${directionPillClass(entry.direction)}`}>{entry.direction ?? "-"}</span></td>
                    <td>{formatCurrency(entry.amount ?? 0)}</td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{entry.createdAt ? new Date(entry.createdAt).toLocaleString() : "-"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </DataPanel>
      </div>

      {message && status === "error" ? (
        <div className="banner-message banner-message-danger" style={{ marginTop: 12 }}>{message}</div>
      ) : null}
    </main>
  );
}
