"use client";

/* eslint-disable @next/next/no-img-element */
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import AddOutlined from "@mui/icons-material/AddOutlined";
import DeleteOutlined from "@mui/icons-material/DeleteOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import { toast } from "sonner";
import { ConfirmDialog, DataPanel, EmptyState, SkeletonBar } from "@/components/ui/workspace";

type ContestRow = {
  _id?: string;
  title: string;
  slug: string;
  description?: string;
  state: string;
  entryFee: number;
  prizePool: number;
  ageMin?: number;
  ageMax?: number;
  slotsLimit?: number;
  bannerUrl?: string;
  defaultVoteWeight: number;
  defaultJudgeWeight: number;
  defaultHimstarVoteWeight?: number;
  createdAt?: string;
};

const nextTransitions: Record<string, string[]> = {
  draft: ["registration_open", "published", "cancelled"],
  published: ["registration_open", "cancelled"],
  registration_open: ["registration_closed", "cancelled"],
  registration_closed: ["running", "cancelled"],
  running: ["completed", "cancelled"],
  completed: ["archived"],
  cancelled: ["archived"],
  archived: [],
};

function rowId(row: ContestRow) {
  return typeof row._id === "string" ? row._id : "";
}

function transitionLabel(target: string, currentState: string) {
  if (target === "registration_open" && currentState === "draft") return "Publish & Open";
  const labels: Record<string, string> = {
    published: "Publish",
    registration_open: "Open registration",
    registration_closed: "Close registration",
    running: "Move to running",
    completed: "Mark completed",
    archived: "Archive",
    cancelled: "Cancel contest",
  };
  return labels[target] ?? target.replaceAll("_", " ");
}

function stateColor(state: string): string {
  const colors: Record<string, string> = {
    draft: "pill-soft-neutral",
    published: "pill-soft-info",
    registration_open: "pill-soft-primary",
    registration_closed: "pill-soft-warning",
    running: "pill-soft-success",
    completed: "pill-soft-info",
    cancelled: "pill-soft-danger",
    archived: "pill-soft-neutral",
  };
  return colors[state] ?? "pill-soft-neutral";
}

export function AdminContestsPage() {
  const [contests, setContests] = useState<ContestRow[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("loading");
  const [message, setMessage] = useState("");
  const [pendingDeleteContest, setPendingDeleteContest] = useState<ContestRow | null>(null);

  async function loadContests() {
    setStatus("loading");
    try {
      const res = await fetch("/api/admin/contests", { cache: "no-store" });
      const data = (await res.json()) as { contests?: ContestRow[]; error?: string };
      if (!res.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load contests."); toast.error(data.error ?? "Unable to load contests."); return; }
      setContests(data.contests ?? []);
      setStatus("idle");
    } catch { setStatus("error"); setMessage("Unable to load contests."); toast.error("Unable to load contests."); }
  }

  async function transition(id: string, to: string) {
    setMessage("");
    try {
      const res = await fetch(`/api/admin/contests/${id}/transition`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ to }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) { setMessage(data.error ?? "Contest transition failed."); toast.error(data.error ?? "Contest transition failed."); return; }
      toast.success(`Contest moved to ${to.replaceAll("_", " ")}.`);
      await loadContests();
    } catch { setMessage("Contest transition failed."); toast.error("Contest transition failed."); }
  }

  async function deleteContest(id: string) {
    try {
      const res = await fetch(`/api/admin/contests/${id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) { toast.error(data.error ?? "Unable to delete contest."); return; }
      toast.success("Contest deleted.");
      await loadContests();
    } catch { toast.error("Unable to delete contest."); }
  }

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/contests", { cache: "no-store" });
        const data = (await res.json()) as { contests?: ContestRow[]; error?: string };
        if (ignore) return;
        if (!res.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load contests."); toast.error(data.error ?? "Unable to load contests."); return; }
        setContests(data.contests ?? []);
        setStatus("idle");
      } catch { if (!ignore) { setStatus("error"); setMessage("Unable to load contests."); toast.error("Unable to load contests."); } }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  const totals = useMemo(() => ({
    active: contests.filter((c) => ["published", "registration_open", "running"].includes(c.state)).length,
    prize: contests.reduce((s, c) => s + c.prizePool, 0),
    entry: contests.reduce((s, c) => s + c.entryFee, 0),
    draft: contests.filter((c) => c.state === "draft").length,
  }), [contests]);

  return (
    <main className="ops-page">
      <div className="page-head" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <p className="page-head-eyebrow">Contest command</p>
          <h1>Contest Control Room</h1>
          <p className="page-head-desc">Create national contests, inspect readiness, publish states, and open setup/detail flows.</p>
        </div>
        <Link className="btn-compact btn-compact-primary" href="/admin/contests/new" style={{ gap: 8, flexShrink: 0 }}>
          <AddOutlined style={{ fontSize: 18 }} /> Create contest
        </Link>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Active</span>
          <strong className="hero-stat-value" style={{ color: "#22c55e" }}>{totals.active}</strong>
          <span className="hero-stat-detail">Published & running</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Total Prize</span>
          <strong className="hero-stat-value">₹{totals.prize.toLocaleString("en-IN")}</strong>
          <span className="hero-stat-detail">Across all contests</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Entry Sum</span>
          <strong className="hero-stat-value">₹{totals.entry.toLocaleString("en-IN")}</strong>
          <span className="hero-stat-detail">Combined entry fees</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Draft</span>
          <strong className="hero-stat-value" style={{ color: "#f59e0b" }}>{totals.draft}</strong>
          <span className="hero-stat-detail">Not yet published</span>
        </article>
      </div>

      <DataPanel title="All contests" description="Every state change is server-validated and audit-ready.">
        <div className="table-wrap">
          <table className="table-inner">
            <thead>
              <tr>
                <th>Contest</th>
                <th>State</th>
                <th>Eligibility</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {status === "loading" ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td><SkeletonBar width="200px" height={18} /></td>
                    <td><SkeletonBar width="70px" height={24} /></td>
                    <td><SkeletonBar width="140px" height={14} /></td>
                    <td><SkeletonBar width="200px" height={34} /></td>
                  </tr>
                ))
              ) : null}
              {status === "error" ? (
                <tr><td colSpan={4} style={{ color: "var(--text-secondary)", textAlign: "center", padding: 32 }}>{message}</td></tr>
              ) : null}
              {status === "idle" && contests.length === 0 ? (
                <tr><td colSpan={4} style={{ padding: 0 }}>
                  <EmptyState
                    title="No contests yet"
                    description="Create the first contest, then add rounds, rewards, judges, and banner media."
                    action={<Link className="primary-link" href="/admin/contests/new">Create contest</Link>}
                  />
                </td></tr>
              ) : null}
              {contests.map((c) => {
                const id = rowId(c);
                return (
                  <tr key={id || c.slug}>
                    <td>
                      <div style={{ display: "flex", gap: 12, alignItems: "center" }}>
                        {c.bannerUrl ? (
                          <img src={c.bannerUrl} alt="" style={{ width: 42, height: 42, borderRadius: 8, objectFit: "cover" }} />
                        ) : (
                          <span style={{ width: 42, height: 42, borderRadius: 8, background: "var(--gradient-primary)", display: "grid", placeItems: "center", fontSize: 18 }}>*</span>
                        )}
                        <div>
                          <strong style={{ fontSize: 15 }}>{c.title}</strong>
                          <div style={{ fontSize: 12, color: "var(--text-muted)", marginTop: 2 }}>{c.slug}</div>
                          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{c.description ?? "No description"}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`pill-soft ${stateColor(c.state)}`}>{c.state.replaceAll("_", " ")}</span></td>
                    <td>
                      <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                        Age {c.ageMin ?? "-"}-{c.ageMax ?? "-"} &middot; Slots {c.slotsLimit ?? "∞"}
                      </span>
                      <div style={{ fontSize: 11, color: "var(--text-muted)", marginTop: 4 }}>
                        Public {c.defaultVoteWeight}% / Judge {c.defaultJudgeWeight}% / Himstar {c.defaultHimstarVoteWeight ?? 0}%
                      </div>
                    </td>
                    <td>
                      <div className="ops-actions">
                        {(nextTransitions[c.state] ?? []).map((target) => (
                          <button className="btn-compact" type="button" onClick={() => void transition(id, target)} disabled={!id} key={target}>
                            {transitionLabel(target, c.state)}
                          </button>
                        ))}
                        <Link className="btn-compact" href={`/admin/contests/view/${c.slug}`}>
                          <VisibilityOutlined style={{ fontSize: 16 }} /> Open
                        </Link>
                        <Link className="btn-compact btn-compact-primary" href={`/admin/contests/${id}/edit`}>
                          Edit
                        </Link>
                        <button className="btn-compact btn-compact-danger" type="button" onClick={() => setPendingDeleteContest(c)}>
                          <DeleteOutlined style={{ fontSize: 16 }} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </DataPanel>
      {message && status !== "error" ? <p className="banner-message banner-message-error" style={{ marginTop: 18 }}>{message}</p> : null}

      <ConfirmDialog
        open={Boolean(pendingDeleteContest)}
        title="Delete this contest?"
        description="This permanently removes the contest and all associated data. This action cannot be undone."
        confirmLabel="Delete contest"
        tone="danger"
        onCancel={() => setPendingDeleteContest(null)}
        onConfirm={() => {
          if (!pendingDeleteContest) return;
          void deleteContest(rowId(pendingDeleteContest));
          setPendingDeleteContest(null);
        }}
      />
    </main>
  );
}
