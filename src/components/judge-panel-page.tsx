"use client";

import { useEffect, useMemo, useState } from "react";
import GavelOutlined from "@mui/icons-material/GavelOutlined";
import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import HowToVoteOutlined from "@mui/icons-material/HowToVoteOutlined";
import PeopleOutlineOutlined from "@mui/icons-material/PeopleOutlineOutlined";
import EmojiEventsOutlined from "@mui/icons-material/EmojiEventsOutlined";
import { MetricSkeleton } from "@/components/ui/workspace";
import { toast } from "sonner";

type ContestRow = {
  _id: string;
  title: string;
  slug: string;
  state: string;
  prizePool: number;
  judgeIds?: string[];
};

type RoundRow = {
  _id: string;
  roundNumber: number;
  title: string;
  state: string;
};

type EnrollmentRow = {
  _id: string;
  userId: string;
  status: string;
};

type ScoreRow = {
  _id?: string;
  participantId: string;
  creativity: number;
  presentation: number;
  confidence: number;
  talent: number;
  totalScore: number;
  feedback?: string;
  createdAt: string;
};


function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function ScoreSlider({
  label,
  value,
  onChange,
}: {
  label: string;
  value: number;
  onChange: (v: number) => void;
}) {
  return (
    <div className="input-field" style={{ margin: 0 }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", margin: 0 }}>
          {label[0].toUpperCase() + label.slice(1)}
        </label>
        <span style={{
          fontSize: 18, fontWeight: 800, color: "var(--primary)", fontVariantNumeric: "tabular-nums",
          minWidth: 32, textAlign: "right",
        }}>
          {value}
        </span>
      </div>
      <input
        type="range"
        min="0"
        max="100"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        style={{ width: "100%", margin: "4px 0", accentColor: "var(--primary)" }}
      />
      <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, color: "var(--text-muted)" }}>
        <span>0</span><span>50</span><span>100</span>
      </div>
    </div>
  );
}

export function JudgePanelPage() {
  const [contests, setContests] = useState<ContestRow[]>([]);
  const [rounds, setRounds] = useState<RoundRow[]>([]);
  const [enrollments, setEnrollments] = useState<EnrollmentRow[]>([]);
  const [scores, setScores] = useState<ScoreRow[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");

  const [selectedContestId, setSelectedContestId] = useState("");
  const [selectedRoundId, setSelectedRoundId] = useState("");
  const [selectedParticipantId, setSelectedParticipantId] = useState("");

  const [creativity, setCreativity] = useState(50);
  const [presentation, setPresentation] = useState(50);
  const [confidence, setConfidence] = useState(50);
  const [talent, setTalent] = useState(50);
  const [feedback, setFeedback] = useState("");
  const [saving, setSaving] = useState(false);
  const [scoredParticipants, setScoredParticipants] = useState<Set<string>>(new Set());

  useEffect(() => {
    let ignore = false;
    async function load() {
      setStatus("loading");
      try {
        const res = await fetch("/api/judge/contests", { cache: "no-store" });
        if (ignore) return;
        if (!res.ok) { setStatus("error"); return; }
        const data = (await res.json()) as { contests?: ContestRow[] };
        const list = data.contests ?? [];
        setContests(list);
        if (list.length > 0) {
          setSelectedContestId(list[0]._id);
        }
        setStatus("idle");
      } catch { if (!ignore) setStatus("error"); }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    if (!selectedContestId) return;
    let ignore = false;
    async function load() {
      try {
        const res = await fetch(`/api/judge/contests/${selectedContestId}/rounds`, { cache: "no-store" });
        if (ignore) return;
        if (!res.ok) { setRounds([]); return; }
        const data = (await res.json()) as { rounds?: RoundRow[] };
        const list = data.rounds ?? [];
        setRounds(list);
        if (list.length > 0) setSelectedRoundId(list[0]._id);
      } catch { setRounds([]); }
    }
    void load();
    return () => { ignore = true; };
  }, [selectedContestId]);

  useEffect(() => {
    if (!selectedContestId || !selectedRoundId) return;
    let ignore = false;
    async function load() {
      try {
        const [partRes, scoreRes] = await Promise.all([
          fetch(`/api/judge/contests/${selectedContestId}/participants`, { cache: "no-store" }),
          fetch(`/api/judge/scores/${selectedContestId}/${selectedRoundId}`, { cache: "no-store" }),
        ]);
        if (ignore) return;
        if (partRes.ok) {
          const pd = (await partRes.json()) as { enrollments?: EnrollmentRow[] };
          setEnrollments(pd.enrollments ?? []);
        }
        if (scoreRes.ok) {
          const sd = (await scoreRes.json()) as { scores?: ScoreRow[] };
          const list = sd.scores ?? [];
          setScores(list);
          setScoredParticipants(new Set(list.map((s) => s.participantId)));
        }
      } catch { /* ignore */ }
    }
    void load();
    return () => { ignore = true; };
  }, [selectedContestId, selectedRoundId]);

  const selectedContest = useMemo(
    () => contests.find((c) => c._id === selectedContestId),
    [contests, selectedContestId],
  );

  async function submitScore(participantId: string) {
    if (!selectedContestId || !selectedRoundId) return;
    setSaving(true);
    try {
      const res = await fetch("/api/judge/scores", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contestId: selectedContestId,
          roundId: selectedRoundId,
          participantId,
          creativity,
          presentation,
          confidence,
          talent,
          feedback: feedback || undefined,
        }),
      });
      const data = (await res.json()) as { error?: string; id?: string };
      if (!res.ok) { toast.error(data.error ?? "Score submit failed."); setSaving(false); return; }
      toast.success("Score submitted.");
      setScoredParticipants((prev) => new Set(prev).add(participantId));
      setSelectedParticipantId("");
      setCreativity(50);
      setPresentation(50);
      setConfidence(50);
      setTalent(50);
      setFeedback("");
    } catch { toast.error("Score submit failed."); }
    setSaving(false);
  }

  const loading = status === "loading";

  return (
    <div className="dashboard-content admin-dashboard-content">
      <section className="welcome-row">
        <div>
          <h1>Judge Panel</h1>
          <p>Score participants across your assigned contests and rounds.</p>
        </div>
      </section>

      {status === "error" ? (
        <p className="auth-message auth-message-error" aria-live="polite">
          Could not load judge data. Check permissions and refresh.
        </p>
      ) : null}

      <section className="metric-grid admin-metric-grid" aria-label="Judge metrics">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <MetricSkeleton key={i} />)
        ) : (
          <>
            <article className="metric-card">
              <span className="dash-icon" aria-hidden="true" style={{ background: "#8b5cf622", boxShadow: "inset 0 0 0 1px #8b5cf633" }}>
                <GavelOutlined />
              </span>
              <span className="mini-muted">Assigned Contests</span>
              <strong>{contests.length}</strong>
              <span className="trend-up">Active judging duty</span>
            </article>
            <article className="metric-card">
              <span className="dash-icon" aria-hidden="true" style={{ background: "#38b2f622", boxShadow: "inset 0 0 0 1px #38b2f633" }}>
                <PeopleOutlineOutlined />
              </span>
              <span className="mini-muted">Participants</span>
              <strong>{enrollments.length}</strong>
              <span className="trend-up">In selected round</span>
            </article>
            <article className="metric-card">
              <span className="dash-icon" aria-hidden="true" style={{ background: "#22c55e22", boxShadow: "inset 0 0 0 1px #22c55e33" }}>
                <CheckCircleOutlineOutlined />
              </span>
              <span className="mini-muted">Scored</span>
              <strong>{scores.length}</strong>
              <span className="trend-up">Completed evaluations</span>
            </article>
            <article className="metric-card">
              <span className="dash-icon" aria-hidden="true" style={{ background: "#f59e0b22", boxShadow: "inset 0 0 0 1px #f59e0b33" }}>
                <HowToVoteOutlined />
              </span>
              <span className="mini-muted">Remaining</span>
              <strong>{enrollments.length - scores.length}</strong>
              <span className="trend-up">Awaiting score</span>
            </article>
          </>
        )}
      </section>

      <div className="admin-workspace-grid">
        <div className="admin-main-stack">
          <article className="dash-card">
            <div className="welcome-row">
              <h2>Selection</h2>
            </div>
            {loading ? (
              <div style={{ display: "grid", gap: 14, padding: 8 }}>
                {Array.from({ length: 2 }).map((_, i) => (
                  <span key={i} className="mini-muted"><span className="skeleton-bar" style={{ width: "100%", height: 40, display: "inline-block" }} /></span>
                ))}
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                <div className="input-field">
                  <label>Contest</label>
                  <select className="input-control" value={selectedContestId} onChange={(e) => setSelectedContestId(e.target.value)}>
                    <option value="">-- Select contest --</option>
                    {contests.map((c) => (
                      <option key={c._id} value={c._id}>{c.title} ({c.state})</option>
                    ))}
                  </select>
                  {contests.length === 0 ? <p className="mini-muted" style={{ marginTop: 6 }}>No contests assigned. Contact admin to add you as a judge.</p> : null}
                </div>
                <div className="input-field">
                  <label>Round</label>
                  <select className="input-control" value={selectedRoundId} onChange={(e) => setSelectedRoundId(e.target.value)} disabled={!selectedContestId}>
                    <option value="">-- Select round --</option>
                    {rounds.map((r) => (
                      <option key={r._id} value={r._id}>Round {r.roundNumber}: {r.title} ({r.state})</option>
                    ))}
                  </select>
                </div>
              </div>
            )}
            {selectedContest ? (
              <div style={{ marginTop: 12, display: "flex", gap: 24, fontSize: 13, color: "var(--text-secondary)" }}>
                <span>Prize: <strong style={{ color: "var(--text-primary)" }}>{formatCurrency(selectedContest.prizePool)}</strong></span>
                <span>Status: <strong style={{ color: "var(--text-primary)" }}>{selectedContest.state}</strong></span>
              </div>
            ) : null}
          </article>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, alignItems: "start" }}>
            <article className="dash-card">
              <div className="welcome-row">
                <h2>Participants</h2>
              </div>
              {!selectedRoundId ? (
                <p className="mini-muted" style={{ padding: 16 }}>Select a contest and round to view participants.</p>
              ) : (
                <div style={{ maxHeight: 400, overflowY: "auto" }}>
                  {enrollments.length === 0 ? (
                    <p className="mini-muted" style={{ padding: 16 }}>No participants enrolled in this round.</p>
                  ) : (
                    enrollments.map((e) => {
                      const scored = scoredParticipants.has(e.userId);
                      return (
                        <div
                          key={e._id}
                          onClick={() => { if (!scored) { setSelectedParticipantId(e.userId); setCreativity(50); setPresentation(50); setConfidence(50); setTalent(50); setFeedback(""); } }}
                          style={{
                            display: "flex", alignItems: "center", gap: 12, padding: "10px 12px",
                            cursor: scored ? "default" : "pointer", opacity: scored ? 0.5 : 1,
                            borderRadius: 8, transition: "background 0.15s",
                            background: selectedParticipantId === e.userId ? "var(--surface-2)" : "transparent",
                            borderBottom: "1px solid var(--border)",
                          }}
                          onMouseEnter={(ev) => { if (!scored && selectedParticipantId !== e.userId) ev.currentTarget.style.background = "var(--surface-1)"; }}
                          onMouseLeave={(ev) => { if (selectedParticipantId !== e.userId) ev.currentTarget.style.background = "transparent"; }}
                        >
                          <div style={{
                            width: 36, height: 36, borderRadius: "50%",
                            background: scored ? "var(--success)" : "var(--primary)",
                            display: "flex", alignItems: "center", justifyContent: "center",
                            color: "#fff", fontSize: 14, fontWeight: 700, flex: "0 0 36px",
                          }}>
                            {e.userId.slice(-2).toUpperCase()}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <strong style={{ fontSize: 14, display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                              {e.userId}
                            </strong>
                            <span className="mini-muted" style={{ fontSize: 11 }}>{e.status}</span>
                          </div>
                          {scored ? <CheckCircleOutlineOutlined style={{ fontSize: 18, color: "var(--success)" }} /> : null}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </article>

            <article className="dash-card">
              <div className="welcome-row">
                <h2>Score Card</h2>
              </div>
              {!selectedParticipantId ? (
                <p className="mini-muted" style={{ padding: 16 }}>Click a participant to begin scoring.</p>
              ) : (
                <div style={{ display: "grid", gap: 8 }}>
                  <div style={{ fontSize: 13, color: "var(--text-secondary)", marginBottom: 4 }}>
                    Scoring: <strong style={{ color: "var(--text-primary)", fontFamily: "var(--font-mono)" }}>{selectedParticipantId}</strong>
                  </div>
                  <ScoreSlider label="creativity" value={creativity} onChange={setCreativity} />
                  <ScoreSlider label="presentation" value={presentation} onChange={setPresentation} />
                  <ScoreSlider label="confidence" value={confidence} onChange={setConfidence} />
                  <ScoreSlider label="talent" value={talent} onChange={setTalent} />
                  <div className="input-field" style={{ margin: 0 }}>
                    <label style={{ fontSize: 13, fontWeight: 600, color: "var(--text-secondary)", margin: 0 }}>Feedback</label>
                    <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Private notes..." className="input-control" style={{ minHeight: 50, marginTop: 4 }} />
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 4 }}>
                    <span style={{ fontSize: 14, color: "var(--text-secondary)" }}>
                      Total: <strong style={{ color: "var(--primary)", fontSize: 20 }}>{creativity + presentation + confidence + talent}</strong>/400
                    </span>
                    <button
                      className="form-button"
                      onClick={() => void submitScore(selectedParticipantId)}
                      disabled={saving}
                      style={{ padding: "8px 20px" }}
                    >
                      {saving ? "Saving..." : "Submit Score"}
                    </button>
                  </div>
                </div>
              )}
            </article>
          </div>

          <article className="dash-card" style={{ marginTop: 0 }}>
            <div className="welcome-row">
              <h2>Recent Scores</h2>
              <span className="mini-muted">{scores.length} total</span>
            </div>
            {scores.length === 0 ? (
              <p className="mini-muted" style={{ padding: 16 }}>No scores submitted yet for this round.</p>
            ) : (
              <div className="data-table">
                <div className="table-row table-head">
                  <span>Participant</span>
                  <span>Creativity</span>
                  <span>Presentation</span>
                  <span>Confidence</span>
                  <span>Talent</span>
                  <span>Total</span>
                </div>
                {scores.slice(0, 10).map((s) => (
                  <div className="table-row" key={s._id ?? s.participantId}>
                    <span className="contest-name" style={{ fontFamily: "var(--font-mono)", fontSize: 12 }}>{s.participantId}</span>
                    <span>{s.creativity}</span>
                    <span>{s.presentation}</span>
                    <span>{s.confidence}</span>
                    <span>{s.talent}</span>
                    <span><strong style={{ color: "var(--primary)" }}>{s.totalScore}</strong></span>
                  </div>
                ))}
              </div>
            )}
          </article>
        </div>

        <aside className="admin-side-stack">
          <section className="side-panel">
            <div className="welcome-row">
              <h2>Scoring Guide</h2>
            </div>
            <div style={{ display: "grid", gap: 10, fontSize: 13, color: "var(--text-secondary)" }}>
              <div><strong style={{ color: "var(--text-primary)" }}>Creativity</strong><br />Originality and artistic expression.</div>
              <div><strong style={{ color: "var(--text-primary)" }}>Presentation</strong><br />Quality and polish of the performance.</div>
              <div><strong style={{ color: "var(--text-primary)" }}>Confidence</strong><br />Stage presence and composure.</div>
              <div><strong style={{ color: "var(--text-primary)" }}>Talent</strong><br />Technical skill and ability.</div>
            </div>
          </section>
          <section className="side-panel">
            <h2>Quick Summary</h2>
            <div className="system-list">
              <div className="system-item">
                <span className="system-left"><span className="mini-square"><GavelOutlined /></span>Contests</span>
                <span>{contests.length}</span>
              </div>
              <div className="system-item">
                <span className="system-left"><span className="mini-square"><EmojiEventsOutlined /></span>Scored</span>
                <span>{scores.length}</span>
              </div>
              <div className="system-item">
                <span className="system-left"><span className="mini-square"><PeopleOutlineOutlined /></span>Pending</span>
                <span>{enrollments.length - scores.length}</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
