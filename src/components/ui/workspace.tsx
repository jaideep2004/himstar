"use client";

import { useEffect, type ReactNode } from "react";
import { toLocalUrl } from "@/lib/urls";

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  media,
}: {
  eyebrow: string;
  title: string;
  description?: string;
  actions?: ReactNode;
  media?: ReactNode;
}) {
  return (
    <section className="workspace-header">
      <div className="workspace-header-copy">
        <p className="eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        {description ? <p>{description}</p> : null}
      </div>
      {media ? <div className="workspace-header-media">{media}</div> : null}
      {actions ? <div className="workspace-header-actions">{actions}</div> : null}
    </section>
  );
}

export function ActionBar({ children, label }: { children: ReactNode; label: string }) {
  return (
    <section className="workspace-actionbar" aria-label={label}>
      {children}
    </section>
  );
}

export function DataPanel({
  title,
  description,
  children,
}: {
  title?: string;
  description?: string;
  children: ReactNode;
}) {
  return (
    <section className="workspace-panel">
      {title || description ? (
        <header className="workspace-panel-head">
          {title ? <h2>{title}</h2> : null}
          {description ? <p>{description}</p> : null}
        </header>
      ) : null}
      {children}
    </section>
  );
}

export function EmptyState({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="empty-state">
      <span className="empty-state-mark" aria-hidden="true" />
      <h2>{title}</h2>
      {description ? <p>{description}</p> : null}
      {action}
    </div>
  );
}

export function StatusPill({ value }: { value: string }) {
  return <span className={`pill pill-${value}`}>{value.replaceAll("_", " ")}</span>;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  tone = "default",
  onCancel,
  onConfirm,
}: {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  tone?: "default" | "danger";
  onCancel: () => void;
  onConfirm: () => void;
}) {
  useEffect(() => {
    if (!open) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCancel();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onCancel, open]);

  if (!open) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onCancel}>
      <section
        className="confirm-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <h2 id="confirm-title">{title}</h2>
        <p>{description}</p>
        <div className="modal-actions">
          <button className="ghost-link" type="button" onClick={onCancel}>
            Cancel
          </button>
          <button className={tone === "danger" ? "danger-button" : "form-button"} type="button" onClick={onConfirm}>
            {confirmLabel}
          </button>
        </div>
      </section>
    </div>
  );
}

export function SkeletonBar({ width = "100%", height = 14 }: { width?: string; height?: number }) {
  return (
    <span
      className="skeleton-bar"
      style={{ inlineSize: width, blockSize: height }}
      aria-hidden="true"
    />
  );
}

export function MetricSkeleton() {
  return (
    <article className="metric-card">
      <span className="dash-icon" aria-hidden="true" style={{ width: 44, height: 44 }}>
        <SkeletonBar width="22px" height={22} />
      </span>
      <span className="mini-muted"><SkeletonBar width="80px" height={12} /></span>
      <strong><SkeletonBar width="100px" height={28} /></strong>
      <span><SkeletonBar width="60px" height={12} /></span>
    </article>
  );
}

export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="data-table">
      {Array.from({ length: rows }).map((_, i) => (
        <div className="table-row" key={i}>
          <span><SkeletonBar width="60%" height={16} /></span>
          <span><SkeletonBar width="40%" height={16} /></span>
          <span><SkeletonBar width="40%" height={16} /></span>
          <span><SkeletonBar width="30%" height={16} /></span>
          <span><SkeletonBar width="50px" height={24} /></span>
        </div>
      ))}
    </div>
  );
}

export function SidePanelSkeleton() {
  return (
    <section className="side-panel">
      <h2><SkeletonBar width="140px" height={18} /></h2>
      <div className="activity-list" style={{ display: "grid", gap: 14 }}>
        {Array.from({ length: 4 }).map((_, i) => (
          <div className="activity-item" key={i}>
            <div className="activity-left">
              <span className="mini-square"><SkeletonBar width="20px" height={20} /></span>
              <div style={{ display: "grid", gap: 4 }}>
                <SkeletonBar width="120px" height={14} />
                <SkeletonBar width="80px" height={12} />
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

export type ReviewVideo = {
  _id?: string;
  contestId: string;
  roundId: string;
  participantId: string;
  videoUrl: string;
  durationSeconds: number;
  status: string;
  participantName?: string | null;
  contestTitle?: string | null;
  roundTitle?: string | null;
  roundNumber?: number | null;
};

export function VideoReviewModal({
  video,
  busy,
  onClose,
  onModerate,
}: {
  video: ReviewVideo | null;
  busy?: boolean;
  onClose: () => void;
  onModerate: (status: "approved" | "rejected" | "blocked", reason?: string) => void;
}) {
  useEffect(() => {
    if (!video) {
      return;
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose, video]);

  if (!video) {
    return null;
  }

  return (
    <div className="modal-backdrop" role="presentation" onMouseDown={onClose}>
      <section
        className="video-review-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-review-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="video-review-player">
          <video src={toLocalUrl(video.videoUrl)} controls playsInline preload="metadata" />
        </div>
        <div className="video-review-side">
          <p className="eyebrow">Submission review</p>
          <h2 id="video-review-title">{video.participantName ?? `Submission #${video._id?.slice(-6) ?? "N/A"}`}</h2>
          <dl>
            <div>
              <dt>Contest</dt>
              <dd>{video.contestTitle ?? video.contestId}</dd>
            </div>
            <div>
              <dt>Round</dt>
              <dd>{video.roundTitle ?? `Round ${video.roundNumber ?? video.roundId}`}</dd>
            </div>
            <div>
              <dt>Duration</dt>
              <dd>{video.durationSeconds} sec</dd>
            </div>
            <div>
              <dt>Status</dt>
              <dd>{video.status}</dd>
            </div>
          </dl>
          <label>
            Review note
            <textarea id="review-reason" placeholder="Required for reject/block" />
          </label>
          <div className="modal-actions">
            <button className="ghost-link" type="button" onClick={onClose}>
              Close
            </button>
            <button type="button" disabled={busy || video.status !== "pending"} onClick={() => onModerate("approved")}>
              Approve video
            </button>
            <button
              className="danger-button"
              type="button"
              disabled={busy || video.status !== "pending"}
              onClick={() => {
                const reason = (document.getElementById("review-reason") as HTMLTextAreaElement | null)?.value;
                onModerate("rejected", reason || "Rejected from moderation desk.");
              }}
            >
              Reject
            </button>
            <button
              className="danger-button"
              type="button"
              disabled={busy || video.status !== "pending"}
              onClick={() => {
                const reason = (document.getElementById("review-reason") as HTMLTextAreaElement | null)?.value;
                onModerate("blocked", reason || "Blocked from moderation desk.");
              }}
            >
              Block
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
