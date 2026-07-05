"use client";

import { useState, type FormEvent } from "react";
import GavelOutlined from "@mui/icons-material/GavelOutlined";
import { toast } from "sonner";

const criteria = ["creativity", "presentation", "confidence", "talent"] as const;

export function JudgePanelPage() {
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/judge/scores", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        contestId: String(form.get("contestId") ?? ""),
        roundId: String(form.get("roundId") ?? ""),
        participantId: String(form.get("participantId") ?? ""),
        creativity: Number(form.get("creativity") ?? 0),
        presentation: Number(form.get("presentation") ?? 0),
        confidence: Number(form.get("confidence") ?? 0),
        talent: Number(form.get("talent") ?? 0),
        feedback: String(form.get("feedback") ?? "") || undefined,
      }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Score submit failed."); toast.error(data.error ?? "Score submit failed."); return; }
    setStatus("success");
    setMessage("Score submitted.");
    toast.success("Score submitted.");
    event.currentTarget.reset();
  }

  return (
    <main className="ops-page">
      <div className="section-header" style={{ borderBottom: "1px solid var(--border)", paddingBottom: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flex: "0 0 44px" }}>
            <GavelOutlined />
          </span>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--primary)", margin: 0 }}>Judging</p>
            <h1 style={{ fontSize: 28, margin: 0 }}>Judge Panel</h1>
            <p style={{ margin: "2px 0 0", color: "var(--text-secondary)", fontSize: 14 }}>Judges score assigned participants once per round. Server enforces judge permission and duplicate safety.</p>
          </div>
        </div>
      </div>

      <section className="card-elevated" style={{ width: "min(560px, 100%)", padding: 24 }}>
        <form className="auth-form editor-form" onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px 20px" }}>
            <label>Contest ID<div className="auth-field"><input name="contestId" placeholder="contest ObjectId" required /></div></label>
            <label>Round ID<div className="auth-field"><input name="roundId" placeholder="round ObjectId" required /></div></label>
            <label className="auth-wide-field" style={{ gridColumn: "1 / -1" }}>Participant ID<div className="auth-field"><input name="participantId" placeholder="participant ObjectId" required /></div></label>
          </div>

          <div className="section-divider" style={{ margin: "16px 0" }} />

          <h3 style={{ fontSize: 15, margin: "0 0 12px", color: "var(--text-primary)" }}>Score criteria (0–100)</h3>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
            {criteria.map((item) => (
              <label key={item} style={{ fontSize: 14 }}>
                {item[0].toUpperCase() + item.slice(1)}
                <div className="auth-field">
                  <input name={item} type="number" min="0" max="100" placeholder="0-100" required />
                </div>
              </label>
            ))}
          </div>

          <label style={{ marginTop: 16 }}>
            Feedback
            <textarea name="feedback" placeholder="Private feedback" className="input-field" style={{ width: "100%", marginTop: 6 }} />
          </label>

          {message ? <p className={`auth-message auth-message-${status === "error" ? "error" : "success"}`} style={{ marginTop: 12 }}>{message}</p> : null}
          <button className="form-button" type="submit" disabled={status === "saving"} style={{ marginTop: 16 }}>
            {status === "saving" ? "Submitting..." : "Submit score"}
          </button>
        </form>
      </section>
    </main>
  );
}
