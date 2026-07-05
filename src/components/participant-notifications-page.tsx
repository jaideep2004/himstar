"use client";

import { useEffect, useState } from "react";
type Announcement = {
  _id?: string;
  title: string;
  body: string;
  audience: string;
  publishAt?: string;
  updatedAt?: string;
};

export function ParticipantNotificationsPage() {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      const res = await fetch("/api/announcements", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { announcements?: Announcement[] };
        if (!ignore) setAnnouncements(data.announcements ?? []);
      }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Inbox</p>
        <h1>Notifications</h1>
        <p className="page-head-desc">Official contest, KYC, voting, and platform announcements.</p>
      </div>

      <div className="table-wrap">
        <table className="table-inner">
          <thead>
            <tr><th>Notice</th><th>Audience</th><th>Date</th><th>Status</th></tr>
          </thead>
          <tbody>
            {announcements.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No notifications yet.</td></tr>
            ) : null}
            {announcements.map((item) => (
              <tr key={item._id ?? item.title}>
                <td>
                  <strong>{item.title}</strong>
                  <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>{item.body}</div>
                </td>
                <td><span className="pill-soft pill-soft-neutral">{item.audience}</span></td>
                <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                  {item.publishAt || item.updatedAt ? new Date(item.publishAt ?? item.updatedAt ?? "").toLocaleDateString() : "-"}
                </td>
                <td><span className="pill-soft pill-soft-success">published</span></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
