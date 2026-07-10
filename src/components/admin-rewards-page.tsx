"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { toast } from "sonner";
import { DataPanel, EmptyState } from "@/components/ui/workspace";

type RewardRule = {
  _id?: string;
  title: string;
  scope: "contest" | "round";
  contestId?: string;
  roundId?: string;
  rankFrom: number;
  rankTo: number;
  rewardType: "cash" | "goodie" | "appliance" | "other";
  amount: number;
  itemName?: string;
  itemValue?: number;
  status: string;
  notes?: string;
};

function money(value: number) {
  return new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(value);
}

function statusPillClass(s: string): string {
  return s === "active" ? "pill-soft-success" : "pill-soft-neutral";
}

export function AdminRewardsPage() {
  const [rules, setRules] = useState<RewardRule[]>([]);
  const [message, setMessage] = useState("");

  async function loadRules() {
    try {
      const response = await fetch("/api/admin/reward-rules", { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as { rules?: RewardRule[] };
        setRules(data.rules ?? []);
      }
    } catch { setRules([]); }
  }

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const response = await fetch("/api/admin/reward-rules", { cache: "no-store" });
        if (response.ok) {
          const data = (await response.json()) as { rules?: RewardRule[] };
          if (!ignore) setRules(data.rules ?? []);
        }
      } catch { if (!ignore) setRules([]); }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    const formElement = event.currentTarget;
    const form = new FormData(formElement);
    const response = await fetch("/api/admin/reward-rules", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: String(form.get("title") ?? ""),
        scope: String(form.get("scope") ?? "contest"),
        contestId: String(form.get("contestId") ?? "") || undefined,
        roundId: String(form.get("roundId") ?? "") || undefined,
        rankFrom: Number(form.get("rankFrom") ?? 1),
        rankTo: Number(form.get("rankTo") ?? 1),
        rewardType: String(form.get("rewardType") ?? "cash"),
        amount: Number(form.get("amount") ?? 0),
        itemName: String(form.get("itemName") ?? "") || undefined,
        itemValue: String(form.get("itemValue") ?? "") ? Number(form.get("itemValue")) : undefined,
        status: String(form.get("status") ?? "active"),
        notes: String(form.get("notes") ?? "") || undefined,
      }),
    });
    if (!response.ok) { const d = (await response.json()) as { error?: string }; setMessage(d.error ?? "Reward rule failed."); toast.error(d.error ?? "Reward rule failed."); return; }
    formElement.reset();
    setMessage("Reward rule saved.");
    toast.success("Reward rule saved.");
    await loadRules();
  }

  async function setStatus(id: string, status: string) {
    try {
      const response = await fetch(`/api/admin/reward-rules/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!response.ok) { toast.error("Reward status update failed."); return; }
      toast.success(`Reward ${status}.`);
      await loadRules();
    } catch { toast.error("Reward status update failed."); }
  }

  const totals = useMemo(() => ({
    active: rules.filter((r) => r.status === "active").length,
    amount: rules.filter((r) => r.status === "active").reduce((s, r) => s + (r.rewardType === "cash" ? r.amount : (r.itemValue ?? 0)), 0),
    paused: rules.filter((r) => r.status === "paused").length,
  }), [rules]);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Rewards</p>
        <h1>Reward Rules</h1>
        <p className="page-head-desc">Define contest or round rewards. Cash payouts still happen later through wallet ledger controls.</p>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Active rules</span>
          <strong className="hero-stat-value" style={{ color: "#22c55e" }}>{totals.active}</strong>
          <span className="hero-stat-detail">Live reward rules</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Payout value</span>
          <strong className="hero-stat-value">{money(totals.amount)}</strong>
          <span className="hero-stat-detail">Active rules total</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Paused</span>
          <strong className="hero-stat-value" style={{ color: "#f59e0b" }}>{totals.paused}</strong>
          <span className="hero-stat-detail">Inactive rules</span>
        </article>
      </div>

      <div className="action-card-grid" style={{ gridTemplateColumns: "1fr 1fr" }}>
        <DataPanel title="Create reward rule" description="Choose scope, reward type, rank range, and payout notes.">
          <form onSubmit={submit} style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div className="input-field" style={{ gridColumn: "1 / -1" }}><label>Title</label><input name="title" required placeholder="Winner prize" className="input-control" /></div>
            <div className="input-field"><label>Scope</label><select name="scope" defaultValue="contest" className="input-control"><option value="contest">Contest</option><option value="round">Round</option></select></div>
            <div className="input-field"><label>Reward type</label><select name="rewardType" defaultValue="cash" className="input-control"><option value="cash">Cash</option><option value="goodie">Goodie</option><option value="appliance">Appliance</option><option value="other">Other</option></select></div>
            <div className="input-field"><label>Contest ID</label><input name="contestId" placeholder="Contest ObjectId" className="input-control" /></div>
            <div className="input-field"><label>Round ID</label><input name="roundId" placeholder="Required for round scope" className="input-control" /></div>
            <div className="input-field"><label>Rank from</label><input name="rankFrom" type="number" min="1" defaultValue="1" required className="input-control" /></div>
            <div className="input-field"><label>Rank to</label><input name="rankTo" type="number" min="1" defaultValue="1" required className="input-control" /></div>
            <div className="input-field"><label>Cash amount</label><input name="amount" type="number" min="0" defaultValue="0" required className="input-control" /></div>
            <div className="input-field"><label>Item name</label><input name="itemName" placeholder="Mixer, phone, merch kit" className="input-control" /></div>
            <div className="input-field"><label>Item value</label><input name="itemValue" type="number" min="0" placeholder="Estimated value" className="input-control" /></div>
            <div className="input-field"><label>Status</label><select name="status" defaultValue="active" className="input-control"><option value="active">Active</option><option value="paused">Paused</option></select></div>
            <div className="input-field" style={{ gridColumn: "1 / -1" }}><label>Notes</label><textarea name="notes" placeholder="Internal payout note" className="input-control" style={{ minHeight: 80 }} /></div>
            {message ? <p className="banner-message banner-message-success" style={{ gridColumn: "1 / -1" }}>{message}</p> : null}
            <button className="btn-compact btn-compact-primary" type="submit" style={{ alignSelf: "flex-start", gridColumn: "1 / -1" }}>Save reward rule</button>
          </form>
        </DataPanel>

        <DataPanel title="Active reward map" description="Rank rewards stay separate from wallet ledger until payout.">
          {rules.length === 0 ? <EmptyState title="No reward rules yet" description="Add cash or item rewards for contest ranks." /> : null}
          {rules.length > 0 ? (
            <div className="table-wrap">
              <table className="table-inner">
                <thead><tr><th>Rule</th><th>Scope</th><th>Reward</th><th>Status</th><th>Action</th></tr></thead>
                <tbody>
                  {rules.map((rule) => (
                    <tr key={rule._id ?? rule.title}>
                      <td><strong>{rule.title}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>Ranks {rule.rankFrom}-{rule.rankTo}</div></td>
                      <td>{rule.scope}<div style={{ fontSize: 12, color: "var(--text-muted)" }}>{rule.roundId ?? rule.contestId ?? "global"}</div></td>
                      <td>{rule.rewardType === "cash" ? money(rule.amount) : rule.itemName ?? rule.rewardType}<div style={{ fontSize: 12, color: "var(--text-muted)" }}>{rule.itemValue ? money(rule.itemValue) : ""}</div></td>
                      <td><span className={`pill-soft ${statusPillClass(rule.status)}`}>{rule.status}</span></td>
                      <td>
                        {rule._id ? (
                          <button className="btn-compact" type="button" onClick={() => void setStatus(rule._id!, rule.status === "active" ? "paused" : "active")}>
                            {rule.status === "active" ? "Pause" : "Activate"}
                          </button>
                        ) : null}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : null}
        </DataPanel>
      </div>
    </main>
  );
}
