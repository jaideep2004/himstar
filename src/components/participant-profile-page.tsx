"use client";

import Link from "next/link";
import { useEffect, useState, type FormEvent } from "react";
import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import EditOutlined from "@mui/icons-material/EditOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";

type PublicUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  age?: number;
  kycStatus?: string;
  contestCategoryInterested?: string;
  address?: { cityName?: string; stateName?: string; countryName?: string; line1?: string };
};

function kycPillClass(s?: string): string {
  const map: Record<string, string> = {
    approved: "pill-soft-success",
    pending: "pill-soft-warning",
    rejected: "pill-soft-danger",
    resubmission_required: "pill-soft-warning",
  };
  return s ? (map[s] ?? "pill-soft-neutral") : "pill-soft-neutral";
}

export function ParticipantProfilePage() {
  const [user, setUser] = useState<PublicUser | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      const response = await fetch("/api/auth/me", { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as { user?: PublicUser | null };
        if (!ignore) setUser(data.user ?? null);
      }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const response = await fetch("/api/user/profile", {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        name: String(form.get("name") ?? ""),
        phone: String(form.get("phone") ?? ""),
        age: Number(form.get("age") ?? 0),
        contestCategoryInterested: String(form.get("contestCategoryInterested") ?? user?.contestCategoryInterested ?? "general"),
        address: {
          cityName: String(form.get("cityName") ?? ""),
          stateName: String(form.get("stateName") ?? ""),
          countryName: String(form.get("countryName") ?? ""),
          line1: String(form.get("line1") ?? "") || undefined,
        },
      }),
    });
    const data = (await response.json()) as { user?: PublicUser; error?: string };
    if (!response.ok) { setMessage(data.error ?? "Profile update failed."); return; }
    setUser(data.user ?? user);
    setMessage("Profile saved.");
  }

  const initials = (user?.name ?? "JD").slice(0, 2).toUpperCase();

  return (
    <main className="ops-page">
      <div className="section-header" style={{ borderBottom: "1px solid var(--border)", paddingBottom: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flex: "0 0 44px" }}>
            <PersonOutlined />
          </span>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--primary)", margin: 0 }}>Profile</p>
            <h1 style={{ fontSize: 28, margin: 0 }}>My Profile</h1>
            <p style={{ margin: "2px 0 0", color: "var(--text-secondary)", fontSize: 14 }}>Keep personal details correct. KYC documents stay in the verification tab.</p>
          </div>
        </div>
      </div>

      <div className="action-card-grid" style={{ gridTemplateColumns: "280px 1fr" }}>
        <aside className="card-elevated" style={{ padding: 24, display: "flex", flexDirection: "column", alignItems: "center", gap: 12, textAlign: "center" }}>
          <span className="avatar" style={{ width: 64, height: 64, fontSize: 22 }}>{initials}</span>
          <h2 style={{ fontSize: 18, margin: 0 }}>{user?.name ?? "Participant"}</h2>
          <p style={{ margin: 0, color: "var(--text-muted)", fontSize: 13 }}>{user?.email ?? "Loading..."}</p>
          <span className={`pill-soft ${kycPillClass(user?.kycStatus)}`} style={{ fontSize: 12 }}>
            {user?.kycStatus?.replaceAll("_", " ") ?? "not submitted"}
          </span>
          <Link className="btn-compact" href="/participant/kyc" style={{ marginTop: 8, display: "inline-flex", alignItems: "center", gap: 6 }}>
            <BadgeOutlined style={{ fontSize: 14 }} /> KYC documents
          </Link>
        </aside>

        <article className="card-elevated" style={{ padding: 24 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <EditOutlined style={{ fontSize: 18, color: "var(--primary)" }} />
            <h2 style={{ fontSize: 18, margin: 0 }}>Personal details</h2>
          </div>
          <form onSubmit={submit} style={{ display: "grid", gap: 18 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div className="input-field"><label>Name</label><input name="name" defaultValue={user?.name ?? ""} required className="input-control" /></div>
              <div className="input-field"><label>Email</label><input value={user?.email ?? ""} readOnly className="input-control" style={{ opacity: 0.6 }} /></div>
              <div className="input-field"><label>Phone</label><input name="phone" defaultValue={user?.phone ?? ""} required className="input-control" /></div>
              <div className="input-field"><label>Age</label><input name="age" type="number" min="1" max="120" defaultValue={user?.age ?? ""} required className="input-control" /></div>
              <div className="input-field"><label>Interested category</label><input name="contestCategoryInterested" defaultValue={user?.contestCategoryInterested ?? ""} className="input-control" /></div>
              <div className="input-field"><label>City</label><input name="cityName" defaultValue={user?.address?.cityName ?? ""} className="input-control" /></div>
              <div className="input-field"><label>State</label><input name="stateName" defaultValue={user?.address?.stateName ?? ""} className="input-control" /></div>
              <div className="input-field"><label>Country</label><input name="countryName" defaultValue={user?.address?.countryName ?? ""} className="input-control" /></div>
            </div>
            <div className="input-field"><label>Address</label><textarea name="line1" defaultValue={user?.address?.line1 ?? ""} className="input-control" style={{ minHeight: 80 }} /></div>
            {message ? <p className="banner-message banner-message-success">{message}</p> : null}
            <button className="btn-compact btn-compact-primary" type="submit" style={{ alignSelf: "flex-start" }}>Save profile</button>
          </form>
        </article>
      </div>
    </main>
  );
}
