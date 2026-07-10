"use client";

import { useEffect, useState } from "react";

type Quiz = {
  _id?: string;
  title: string;
  status: string;
  contestId: string;
  questions: number;
};

export function AdminQuizPage() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/admin/quiz", { cache: "no-store" });
        const data = (await res.json()) as { quizzes?: Quiz[]; error?: string };
        if (ignore) return;
        if (!res.ok) { setStatus("error"); return; }
        setQuizzes(data.quizzes ?? []);
        setStatus("idle");
      } catch { if (!ignore) setStatus("error"); }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Engagement</p>
        <h1>Quiz</h1>
        <p className="page-head-desc">Create and manage quiz rounds for contests.</p>
      </div>

      {status === "idle" && quizzes.length === 0 ? (
        <div className="empty-state-box">
          <h3>No quizzes yet</h3>
          <p>Create quizzes from the contest management area.</p>
        </div>
      ) : null}

      <div className="table-wrap">
        <table className="table-inner">
          <thead><tr><th>Title</th><th>Status</th><th>Questions</th></tr></thead>
          <tbody>
            {status === "loading" ? (
              Array.from({ length: 2 }).map((_, i) => (
                <tr key={i}>
                  <td><span className="skeleton-bar" style={{ width: "60%", height: 16, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: 60, height: 22, display: "inline-block" }} /></td>
                  <td><span className="skeleton-bar" style={{ width: 30, height: 16, display: "inline-block" }} /></td>
                </tr>
              ))
            ) : null}
            {status === "error" ? <tr><td colSpan={3} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>Unable to load quizzes.</td></tr> : null}
            {quizzes.map((q, idx) => (
              <tr key={q._id ?? q.title} style={{ animation: `fadeSlideIn 0.2s ease ${idx * 0.04}s both` }}>
                <td><strong>{q.title}</strong><div style={{ fontSize: 12, color: "var(--text-muted)" }}>{q.contestId}</div></td>
                <td><span className={`pill-soft ${q.status === "published" ? "pill-soft-success" : q.status === "draft" ? "pill-soft-neutral" : "pill-soft-info"}`}>{q.status}</span></td>
                <td>{q.questions}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
