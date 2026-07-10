"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import EmailOutlined from "@mui/icons-material/EmailOutlined";
import KeyOutlined from "@mui/icons-material/KeyOutlined";
import LockOutlined from "@mui/icons-material/LockOutlined";

const copy = {
  "verify-email": {
    eyebrow: "Email security",
    title: "Verify email",
    detail: "Paste verification token from email. API marks account email as verified.",
    endpoint: "/api/auth/verify-email",
    button: "Verify email",
    fields: [{ name: "token", label: "Verification token", type: "text", icon: <KeyOutlined key="token" /> }],
  },
  "forgot-password": {
    eyebrow: "Account recovery",
    title: "Forgot password",
    detail: "Request reset link. Response stays generic to prevent account discovery.",
    endpoint: "/api/auth/forgot-password",
    button: "Send reset link",
    fields: [{ name: "email", label: "Email", type: "email", icon: <EmailOutlined key="email" /> }],
  },
  "reset-password": {
    eyebrow: "Account recovery",
    title: "Reset password",
    detail: "Use reset token and new password. Token is single-use and expires.",
    endpoint: "/api/auth/reset-password",
    button: "Reset password",
    fields: [
      { name: "token", label: "Reset token", type: "text", icon: <KeyOutlined key="token" /> },
      { name: "password", label: "New password", type: "password", icon: <LockOutlined key="password" /> },
    ],
  },
};

export function AuthFlowPage({
  type,
}: {
  type: "verify-email" | "forgot-password" | "reset-password";
}) {
  const page = copy[type];
  const [status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("loading");
    setMessage("");

    const formEl = event.currentTarget;
    const form = new FormData(formEl);
    const payload = Object.fromEntries(page.fields.map((field) => [field.name, String(form.get(field.name) ?? "")]));
    try {
      const response = await fetch(page.endpoint, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Request failed."); return; }
      setStatus("success");
      setMessage("Request completed.");
      formEl.reset();
    } catch { setStatus("error"); setMessage("Request failed."); }
  }

  return (
    <main className="auth-page auth-flow-page">
      <section className="auth-card auth-flow-card">
        <p className="eyebrow">{page.eyebrow}</p>
        <h1>{page.title}</h1>
        <p>{page.detail}</p>
        <form className="auth-form" onSubmit={handleSubmit}>
          {page.fields.map((field) => (
            <label key={field.name}>
              {field.label}
              <div className="auth-field">
                {field.icon}
                <input name={field.name} type={field.type} autoComplete="off" required />
              </div>
            </label>
          ))}
          {message ? (
            <p className={`auth-message auth-message-${status === "error" ? "error" : "success"}`}>{message}</p>
          ) : null}
          <button className="form-button" type="submit" disabled={status === "loading"}>
            {status === "loading" ? "Please wait..." : page.button}
          </button>
        </form>
        <Link className="ghost-link" href="/login">
          Back to login
        </Link>
      </section>
    </main>
  );
}
