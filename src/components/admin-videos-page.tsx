"use client";

import { useEffect, useMemo, useState } from "react";
import { toast } from "sonner";
import {
  DataPanel,
  EmptyState,
  VideoReviewModal,
  type ReviewVideo,
} from "@/components/ui/workspace";

type VideoRow = {
  _id?: string;
  contestId: string;
  roundId: string;
  participantId: string;
  videoUrl: string;
  durationSeconds: number;
  status: "pending" | "approved" | "rejected" | "blocked";
  createdAt?: string;
  participantName?: string | null;
  contestTitle?: string | null;
  roundTitle?: string | null;
  roundNumber?: number | null;
};

function rowId(row: VideoRow) {
  return typeof row._id === "string" ? row._id : "";
}

function statusPillClass(s: string): string {
  const map: Record<string, string> = {
    approved: "pill-soft-success",
    pending: "pill-soft-warning",
    rejected: "pill-soft-danger",
    blocked: "pill-soft-danger",
  };
  return map[s] ?? "pill-soft-neutral";
}

export function AdminVideosPage() {
  const [videos, setVideos] = useState<VideoRow[]>([]);
  const [selectedVideo, setSelectedVideo] = useState<VideoRow | null>(null);
  const [status, setStatus] = useState<"idle" | "loading" | "saving" | "error">("loading");
  const [filter, setFilter] = useState<"all" | "pending" | "approved" | "rejected" | "blocked">("all");

  async function loadVideos() {
    setStatus("loading");
    try {
      const q = filter === "all" ? "" : `?status=${filter}`;
      const response = await fetch(`/api/admin/videos${q}`, { cache: "no-store" });
      const data = (await response.json()) as { videos?: VideoRow[]; error?: string };
      if (!response.ok) { setStatus("error"); toast.error(data.error ?? "Unable to load video queue."); return; }
      setVideos(data.videos ?? []);
      setStatus("idle");
    } catch { setStatus("error"); toast.error("Unable to load video queue."); }
  }

  async function moderate(id: string, nextStatus: "approved" | "rejected" | "blocked", reason?: string) {
    setStatus("saving");
    try {
      const response = await fetch(`/api/admin/videos/${id}/moderate`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          rejectionReason: nextStatus === "approved" ? undefined : reason || "Rejected from moderation desk.",
        }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) { setStatus("idle"); toast.error(data.error ?? "Video moderation failed."); return; }
      toast.success(`Video ${nextStatus}.`);
      setSelectedVideo(null);
      await loadVideos();
    } catch { setStatus("idle"); toast.error("Video moderation failed."); }
  }

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const q = filter === "all" ? "" : `?status=${filter}`;
        const response = await fetch(`/api/admin/videos${q}`, { cache: "no-store" });
        const data = (await response.json()) as { videos?: VideoRow[]; error?: string };
        if (ignore) return;
        if (!response.ok) { setStatus("error"); toast.error(data.error ?? "Unable to load video queue."); return; }
        setVideos(data.videos ?? []);
        setStatus("idle");
      } catch { if (!ignore) { setStatus("error"); toast.error("Unable to load video queue."); } }
    }
    void load();
    return () => { ignore = true; };
  }, [filter]);

  const counts = useMemo(() => ({
    pending: videos.filter((v) => v.status === "pending").length,
    approved: videos.filter((v) => v.status === "approved").length,
    rejected: videos.filter((v) => v.status === "rejected").length,
  }), [videos]);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Moderation desk</p>
        <h1>Submission Review</h1>
        <p className="page-head-desc">Open each submission in a secure review modal. Approved videos become public voting entries.</p>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Pending</span>
          <strong className="hero-stat-value" style={{ color: "#eab308" }}>{counts.pending}</strong>
          <span className="hero-stat-detail">Awaiting review</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Approved</span>
          <strong className="hero-stat-value" style={{ color: "#22c55e" }}>{counts.approved}</strong>
          <span className="hero-stat-detail">Published</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Rejected</span>
          <strong className="hero-stat-value" style={{ color: "#ef4444" }}>{counts.rejected}</strong>
          <span className="hero-stat-detail">Blocked or denied</span>
        </article>
      </div>

      <div className="data-actions">
        <div className="tab-group">
          {(["pending", "all", "approved", "rejected", "blocked"] as const).map((item) => (
            <button className={`tab-item ${filter === item ? "tab-item-active" : ""}`} key={item} type="button" onClick={() => setFilter(item)}>
              {item === "all" ? "All" : item}
            </button>
          ))}
        </div>
      </div>

      <DataPanel title="Review queue" description="Click any row to watch, approve, reject, or block the submission.">
        {status === "loading" ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ display: "flex", gap: 12, padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
              <span className="skeleton-bar" style={{ width: 80, height: 16, display: "inline-block" }} />
              <span className="skeleton-bar" style={{ width: 120, height: 16, display: "inline-block" }} />
              <span className="skeleton-bar" style={{ width: 60, height: 22, display: "inline-block" }} />
              <span className="skeleton-bar" style={{ width: 100, height: 30, display: "inline-block" }} />
            </div>
          ))
        ) : null}
        {status === "idle" && videos.length === 0 ? (
          <EmptyState title="No pending videos" description="New submissions will appear here for review." />
        ) : null}
        <div className="table-wrap">
          <table className="table-inner">
            <thead>
              <tr>
                <th>Participant</th>
                <th>Round / Contest</th>
                <th>Duration</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {videos.map((video) => {
                const id = rowId(video);
                return (
                  <tr key={id || `${video.participantId}-${video.roundId}`}>
                    <td><strong>{video.participantName ?? `User ${video.participantId?.slice(-6) ?? "?"}`}</strong></td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                      <div>{video.roundTitle ?? `Round ${video.roundNumber ?? video.roundId}`}</div>
                      <div>{video.contestTitle ?? video.contestId}</div>
                    </td>
                    <td>{video.durationSeconds}s</td>
                    <td><span className={`pill-soft ${statusPillClass(video.status)}`}>{video.status}</span></td>
                    <td>
                      <button className="btn-compact btn-compact-primary" type="button" onClick={() => setSelectedVideo(video)} disabled={!id}>
                        Review
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </DataPanel>

      {selectedVideo && (
        <VideoReviewModal
          video={selectedVideo as ReviewVideo | null}
          busy={status === "saving"}
          onClose={() => setSelectedVideo(null)}
          onModerate={(nextStatus, reason) => {
            const id = selectedVideo ? rowId(selectedVideo) : "";
            if (!id) { toast.error("Missing video id."); return; }
            void moderate(id, nextStatus, reason);
          }}
        />
      )}
    </main>
  );
}
