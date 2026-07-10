"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import PersonSearchOutlined from "@mui/icons-material/PersonSearchOutlined";
import { toast } from "sonner";

export function AdminCreateUserPage() {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "saving" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleCreateUser(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("saving");
    setMessage("");
    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    try {
      const res = await fetch("/api/admin/users", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          name: String(form.get("name") ?? ""),
          email: String(form.get("email") ?? ""),
          phone: String(form.get("phone") ?? ""),
          password: String(form.get("password") ?? ""),
          role: String(form.get("role") ?? "judge"),
        }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        setStatus("error");
        const msg = data.error ?? "Unable to create user.";
        setMessage(msg);
        toast.error(msg);
        return;
      }
      toast.success("Account created.");
      router.push("/admin/users");
    } catch { setStatus("error"); setMessage("Unable to create user."); toast.error("Unable to create user."); }
  }

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Identity control</p>
        <h1>Create User</h1>
        <p className="page-head-desc">Provision accounts for judges, participants, and viewers.</p>
      </div>

      <section className="card-elevated" style={{ padding: 28, maxWidth: 720 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
          <span style={{ display: "grid", width: 44, height: 44, placeItems: "center", borderRadius: 12, background: "rgba(139,92,246,0.14)", color: "var(--primary-light)" }}>
            <PersonSearchOutlined />
          </span>
          <div>
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 900 }}>Provision account</h2>
            <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>Use this for judges, participants, and viewers.</p>
          </div>
        </div>
        <hr className="section-divider" />
        <form onSubmit={handleCreateUser} style={{ display: "grid", gap: 20, marginTop: 20 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
            <div className="input-field">
              <label>Full name</label>
              <input name="name" autoComplete="off" placeholder="Aarav Mehta" className="input-control" required />
            </div>
            <div className="input-field">
              <label>Email</label>
              <input name="email" type="email" autoComplete="off" placeholder="name@himstar.in" className="input-control" required />
            </div>
            <div className="input-field">
              <label>Phone</label>
              <input name="phone" type="tel" autoComplete="off" placeholder="+91 98765 43210" className="input-control" required />
            </div>
            <div className="input-field">
              <label>Temporary password</label>
              <input name="password" type="password" autoComplete="new-password" placeholder="Min 8 characters" className="input-control" required />
            </div>
          </div>
          <div className="input-field">
            <label>Role</label>
            <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
              {["judge", "participant", "viewer"].map((role) => (
                <label key={role} style={{ display: "flex", alignItems: "center", gap: 8, padding: "10px 18px", borderRadius: "var(--radius-sm)", border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.02)", cursor: "pointer", fontSize: 14 }}>
                  <input name="role" type="radio" value={role} defaultChecked={role === "judge"} />
                  <strong style={{ textTransform: "capitalize" }}>{role}</strong>
                </label>
              ))}
            </div>
          </div>
          {message ? <p className={`auth-message auth-message-${status === "error" ? "error" : "success"}`}>{message}</p> : null}
          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn-compact btn-compact-primary" type="submit" disabled={status === "saving"} style={{ minHeight: 44, padding: "0 28px" }}>
              {status === "saving" ? "Creating..." : "Create account"}
            </button>
            <button className="btn-compact" type="button" onClick={() => router.push("/admin/users")} style={{ minHeight: 44, padding: "0 28px" }}>
              Cancel
            </button>
          </div>
        </form>
      </section>
    </main>
  );
}
