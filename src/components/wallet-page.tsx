"use client";

import { useEffect, useState, type FormEvent } from "react";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import SendOutlined from "@mui/icons-material/SendOutlined";

type Wallet = {
  _id?: string;
  userId: string;
  availableBalance: number;
  pendingBalance: number;
  updatedAt?: string;
};

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

export function WalletPage() {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const [submitStatus, setSubmitStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      const response = await fetch("/api/wallet", { cache: "no-store" });
      const data = (await response.json()) as { wallet?: Wallet | null };
      if (ignore) return;
      if (!response.ok) { setStatus("error"); return; }
      setWallet(data.wallet ?? null);
      setStatus("idle");
    }
    void load();
    return () => { ignore = true; };
  }, []);

  async function handleWithdrawal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitStatus("saving");
    setMessage("");
    if (!wallet?._id) { setSubmitStatus("error"); setMessage("Wallet not found for this user."); return; }
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/wallet/withdrawals", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        walletId: wallet._id,
        amount: Number(form.get("amount") ?? 0),
        method: String(form.get("method") ?? "upi"),
        destination: String(form.get("destination") ?? ""),
      }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) { setSubmitStatus("error"); setMessage(data.error ?? "Withdrawal request failed."); return; }
    setSubmitStatus("success");
    setMessage("Withdrawal request sent for admin approval.");
  }

  return (
    <main className="ops-page">
      <div className="section-header" style={{ borderBottom: "1px solid var(--border)", paddingBottom: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flex: "0 0 44px" }}>
            <AccountBalanceWalletOutlined />
          </span>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--primary)", margin: 0 }}>Wallet</p>
            <h1 style={{ fontSize: 28, margin: 0 }}>Wallet Ledger</h1>
            <p style={{ margin: "2px 0 0", color: "var(--text-secondary)", fontSize: 14 }}>Balances come from the wallet source collection. Withdrawals reserve funds before admin approval.</p>
          </div>
        </div>
      </div>

      <div className="hero-stats-row" style={{ marginBottom: 24 }}>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Available</span>
          <strong className="hero-stat-value" style={{ color: "#22c55e" }}>
            {wallet ? formatCurrency(wallet.availableBalance) : status === "loading" ? "Loading" : "-"}
          </strong>
          <span className="hero-stat-detail">Ready to withdraw</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Pending</span>
          <strong className="hero-stat-value" style={{ color: "#eab308" }}>
            {wallet ? formatCurrency(wallet.pendingBalance) : status === "loading" ? "Loading" : "-"}
          </strong>
          <span className="hero-stat-detail">Under admin review</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Wallet ID</span>
          <strong className="hero-stat-value" style={{ fontSize: 14, color: "var(--text-secondary)" }}>{wallet ? `#${wallet._id?.slice(-6) ?? "N/A"}` : "Not created"}</strong>
          <span className="hero-stat-detail">Reference for support</span>
        </article>
      </div>

      <section className="card-elevated" style={{ width: "min(480px, 100%)", padding: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <SendOutlined style={{ fontSize: 18, color: "var(--primary)" }} />
          <div>
            <h2 style={{ fontSize: 18, margin: 0 }}>Request payout</h2>
            <p style={{ margin: "2px 0 0", color: "var(--text-secondary)", fontSize: 13 }}>Submit a withdrawal request for admin approval.</p>
          </div>
        </div>
        <form onSubmit={handleWithdrawal} style={{ display: "grid", gap: 18 }}>
          <div className="input-field"><label>Amount (₹)</label><input name="amount" type="number" min="1" max={wallet?.availableBalance ?? undefined} required className="input-control" /></div>
          <div className="input-field"><label>Method</label><select name="method" defaultValue="upi" className="input-control"><option value="upi">UPI</option><option value="bank">Bank</option></select></div>
          <div className="input-field"><label>Destination</label><input name="destination" placeholder="UPI ID or bank reference" required className="input-control" /></div>
          {message ? <p className={`banner-message ${submitStatus === "error" ? "banner-message-error" : "banner-message-success"}`}>{message}</p> : null}
          <button className="btn-compact btn-compact-primary" type="submit" disabled={!wallet || submitStatus === "saving"} style={{ alignSelf: "flex-start" }}>
            {submitStatus === "saving" ? "Submitting..." : "Submit withdrawal"}
          </button>
        </form>
      </section>
    </main>
  );
}
