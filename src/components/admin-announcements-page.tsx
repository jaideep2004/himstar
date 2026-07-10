"use client";

import { useEffect, useState, type FormEvent } from "react";
import { EmptyState } from "@/components/ui/workspace";

type Announcement = {
  _id?: string;
  title: string;
  body: string;
  audience: string;
  status: string;
  publishAt?: string;
};

function statusPillClass(s: string): string {
  const map: Record<string, string> = { published: "pill-soft-success", draft: "pill-soft-neutral", archived: "pill-soft-info" };
  return map[s] ?? "pill-soft-neutral";
}

export function AdminAnnouncementsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [message, setMessage] = useState("");

  async function loadAnnouncements() {
    try {
      const response = await fetch("/api/admin/announcements", { cache: "no-store" });
      if (response.ok) {
        const data = (await response.json()) as { announcements?: Announcement[] };
        setAnnouncements(data.announcements ?? []);
      }
    } catch { setAnnouncements([]); }
  }

  useEffect(() => {
    let ignore = false;
    async function loadInitialAnnouncements() {
      try {
        const response = await fetch("/api/admin/announcements", { cache: "no-store" });
        if (response.ok) {
          const data = (await response.json()) as { announcements?: Announcement[] };
          if (!ignore) { setAnnouncements(data.announcements ?? []); }
        }
      } catch { if (!ignore) setAnnouncements([]); }
    }
    void loadInitialAnnouncements();
    return () => { ignore = true; };
  }, []);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    const res = await fetch("/api/admin/announcements", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        title: String(data.get("title") ?? ""),
        body: String(data.get("body") ?? ""),
        audience: String(data.get("audience") ?? "all"),
        status: String(data.get("status") ?? "draft"),
        publishAt: String(data.get("publishAt") ?? "") || undefined,
      }),
    });
    if (!res.ok) {
      const err = (await res.json()) as { error?: string };
      setMessage(err.error ?? "Failed to save announcement.");
      return;
    }
    form.reset();
    setMessage("Announcement created.");
    await loadAnnouncements();
  }

  async function update(id: string, status: string) {
    try {
      const res = await fetch(`/api/admin/announcements/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status }),
      });
      if (!res.ok) { setMessage("Failed to update announcement."); return; }
      await loadAnnouncements();
    } catch { setMessage("Failed to update announcement."); }
  }

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Content</p>
        <h1>Announcements</h1>
        <p className="page-head-desc">Create role-targeted notices shown in participant/viewer notification inboxes.</p>
      </div>

      <div style={{ display: "grid", gap: 28 }}>
        <article className="card-elevated" style={{ padding: 24 }}>
          <h2 className="section-header" style={{ margin: "0 0 18px", fontSize: 18 }}>New announcement</h2>
          <form onSubmit={submit} style={{ display: "grid", gap: 18, maxWidth: 560 }}>
            <div className="input-field"><label>Title</label><input name="title" required placeholder="Contest update" className="input-control" /></div>
            <div className="input-field"><label>Audience</label><select name="audience" defaultValue="all" className="input-control">
              <option value="all">All</option><option value="participant">Participants</option><option value="viewer">Viewers</option><option value="judge">Judges</option><option value="admin">Admins</option>
            </select></div>
            <div style={{ display: "flex", gap: 12 }}>
              <div className="input-field" style={{ flex: 1 }}><label>Status</label><select name="status" defaultValue="draft" className="input-control">
                <option value="draft">Draft</option><option value="published">Published</option>
              </select></div>
              <div className="input-field" style={{ flex: 1 }}><label>Publish at</label><input name="publishAt" type="datetime-local" className="input-control" /></div>
            </div>
            <div className="input-field"><label>Message</label><textarea name="body" required className="input-control" style={{ minHeight: 100 }} placeholder="Write clear public message..." /></div>
            {message ? <div className={`banner-message ${message.includes("Failed") || message.includes("failed") ? "banner-message-danger" : "banner-message-success"}`}>{message}</div> : null}
            <button className="btn-compact btn-compact-primary" type="submit" style={{ alignSelf: "flex-start" }}>Save announcement</button>
          </form>
        </article>

        <div className="table-wrap">
          <table className="table-inner">
            <thead><tr><th>Message</th><th>Audience</th><th>Status</th><th>Action</th></tr></thead>
            <tbody>
              {announcements.length === 0 ? (
                <tr><td colSpan={4}><EmptyState title="No announcements" description="Create one above to broadcast to users." /></td></tr>
              ) : null}
              {announcements.map((item, idx) => (
                <tr key={item._id ?? item.title} style={{ animation: `fadeSlideIn 0.25s ease ${idx * 0.04}s both` }}>
                  <td><strong>{item.title}</strong><div style={{ fontSize: 13, color: "var(--text-secondary)" }}>{item.body}</div></td>
                  <td><span className="pill-soft pill-soft-info">{item.audience}</span></td>
                  <td><span className={`pill-soft ${statusPillClass(item.status)}`}>{item.status}</span></td>
                  <td>{item._id ? (
                    <button className="btn-compact btn-compact-neutral" type="button" onClick={() => void update(item._id!, item.status === "published" ? "archived" : "published")} style={{ fontSize: 12 }}>
                      {item.status === "published" ? "Archive" : "Publish"}
                    </button>
                  ) : <span style={{ color: "var(--text-muted)", fontSize: 13 }}>—</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </main>
  );
}
