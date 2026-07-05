"use client";

import { useState, type FormEvent } from "react";

type PublicQuestion = {
  _id?: string;
  prompt: string;
  type: string;
  mediaUrl?: string;
  options: Array<{ id: string; label: string }>;
  points: number;
  timeLimitSeconds: number;
};

export function ParticipantQuizPage() {
  const [contestId, setContestId] = useState("");
  const [roundId, setRoundId] = useState("");
  const [attemptId, setAttemptId] = useState("");
  const [questions, setQuestions] = useState<PublicQuestion[]>([]);
  const [message, setMessage] = useState("");

  async function startAttempt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/quiz/attempts", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ contestId, roundId: roundId || undefined }),
    });
    const data = (await response.json()) as { id?: string; error?: string };
    if (!response.ok || !data.id) {
      setMessage(data.error ?? "Could not start quiz.");
      return;
    }

    const questionsResponse = await fetch(
      `/api/quiz/questions?contestId=${encodeURIComponent(contestId)}${roundId ? `&roundId=${encodeURIComponent(roundId)}` : ""}`,
      { cache: "no-store" },
    );
    const questionsData = (await questionsResponse.json()) as {
      questions?: PublicQuestion[];
      error?: string;
    };
    setAttemptId(data.id);
    setQuestions(questionsData.questions ?? []);
    setMessage("Quiz started.");
  }

  async function submitAttempt(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const answers = questions.map((question) => ({
      questionId: question._id ?? "",
      selectedOptionId: String(form.get(question._id ?? "") ?? ""),
    }));
    const response = await fetch(`/api/quiz/attempts/${attemptId}/submit`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ answers }),
    });
    const data = (await response.json()) as { attempt?: { score?: number }; error?: string };
    setMessage(response.ok ? `Submitted. Score ${data.attempt?.score ?? 0}.` : data.error ?? "Submit failed.");
  }

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Quiz arena</p>
        <h1>Quiz Arena</h1>
        <p className="page-head-desc">Start attempts, answer timed questions, and write results to quiz leaderboards.</p>
      </div>

      {message ? (
        <div className={`banner-message ${message.includes("failed") || message.includes("Could not") || message.includes("Failed") ? "banner-message-danger" : "banner-message-success"}`} style={{ marginBottom: 20 }}>
          {message}
        </div>
      ) : null}

      <div style={{ display: "grid", gap: 28 }}>
        <article className="card-elevated" style={{ padding: 24, maxWidth: 480 }}>
          <h2 className="section-header" style={{ margin: "0 0 16px", fontSize: 18 }}>Start Quiz</h2>
          <form className="auth-form" onSubmit={startAttempt}>
            <label>Contest ID<input value={contestId} onChange={(e) => setContestId(e.target.value)} className="input-field" required /></label>
            <label>Round ID<input value={roundId} onChange={(e) => setRoundId(e.target.value)} className="input-field" /></label>
            <button className="btn-compact btn-compact-primary" type="submit" style={{ alignSelf: "flex-start" }}>Start Attempt</button>
          </form>
        </article>

        {questions.length > 0 ? (
          <article className="card-elevated" style={{ padding: 24 }}>
            <h2 className="section-header" style={{ margin: "0 0 16px", fontSize: 18 }}>Answer Questions</h2>
            <form className="auth-form" onSubmit={submitAttempt} style={{ display: "grid", gap: 20 }}>
              {questions.map((question, index) => (
                <fieldset key={question._id ?? question.prompt} style={{ border: "1px solid var(--border)", borderRadius: 10, padding: 16, margin: 0 }}>
                  <legend style={{ fontSize: 15, fontWeight: 600, color: "var(--text-primary)", padding: "0 8px" }}>
                    {index + 1}. {question.prompt}
                  </legend>
                  {question.mediaUrl ? (
                    <div style={{ marginBottom: 10 }}>
                      <a href={question.mediaUrl} target="_blank" rel="noopener noreferrer" className="ghost-link" style={{ fontSize: 13, color: "var(--primary)" }}>
                        Open media link
                      </a>
                    </div>
                  ) : null}
                  <div style={{ display: "grid", gap: 8 }}>
                    {question.options.map((option) => (
                      <label key={option.id} style={{ display: "flex", alignItems: "center", gap: 8, fontSize: 14, cursor: "pointer" }}>
                        <input name={question._id} type="radio" value={option.id} required className="input-field" style={{ width: "auto" }} />
                        {option.label}
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
              <button className="btn-compact btn-compact-primary" type="submit" disabled={!attemptId} style={{ alignSelf: "flex-start" }}>
                Submit Answers
              </button>
            </form>
          </article>
        ) : null}
      </div>
    </main>
  );
}
