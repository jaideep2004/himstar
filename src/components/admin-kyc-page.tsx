"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useState } from "react";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import HourglassTopOutlined from "@mui/icons-material/HourglassTopOutlined";
import OpenInNewOutlined from "@mui/icons-material/OpenInNewOutlined";
import PictureAsPdfOutlined from "@mui/icons-material/PictureAsPdfOutlined";
import ReplayOutlined from "@mui/icons-material/ReplayOutlined";
import VisibilityOutlined from "@mui/icons-material/VisibilityOutlined";
import { toast } from "sonner";
import { ConfirmDialog, MetricSkeleton } from "@/components/ui/workspace";

type KycRow = {
  _id?: string;
  userId: string;
  userName?: string;
  status: "pending" | "approved" | "rejected" | "resubmission_required";
  aadhaarFrontUrl: string;
  aadhaarBackUrl: string;
  ageProofUrl?: string;
  remarks?: string;
  createdAt?: string;
};

type KycStatus = KycRow["status"];

function rowId(row: KycRow) {
  return typeof row._id === "string" ? row._id : "";
}

function isImageUrl(url: string) {
  return /\.(png|jpe?g|webp)(\?|$)/i.test(url);
}

const labelByStatus: Record<KycStatus, string> = {
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  resubmission_required: "Resubmit",
};

function DocumentOverlay({ url, label, onClose }: { url: string; label: string; onClose: () => void }) {
  return (
    <>
      <div style={{ position: "fixed", inset: 0, zIndex: 1000, background: "rgba(0,0,0,0.8)", backdropFilter: "blur(12px)" }} onClick={onClose} />
      <div style={{
        position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        zIndex: 1001, width: "min(900px, 94vw)", maxHeight: "92vh",
        background: "var(--card-bg)", borderRadius: 20, overflow: "hidden",
        border: "1px solid var(--glass-border)", boxShadow: "0 40px 80px rgba(0,0,0,0.6)",
        display: "flex", flexDirection: "column",
      }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", borderBottom: "1px solid var(--glass-border)" }}>
          <strong style={{ fontSize: 16 }}>{label}</strong>
          <div style={{ display: "flex", gap: 10 }}>
            <a href={url} target="_blank" rel="noreferrer" className="btn-compact" style={{ fontSize: 13, display: "flex", alignItems: "center", gap: 5 }}>
              <OpenInNewOutlined style={{ fontSize: 15 }} /> Open in new tab
            </a>
            <button className="btn-compact" type="button" onClick={onClose}><CloseOutlined style={{ fontSize: 18 }} /></button>
          </div>
        </div>
        <div style={{ flex: 1, overflow: "auto", display: "grid", placeItems: "center", padding: 24, background: "#0a0a0f", minHeight: 400 }}>
          {isImageUrl(url) ? (
            <img src={url} alt={label} style={{ maxWidth: "100%", maxHeight: "75vh", objectFit: "contain", borderRadius: 10 }} />
          ) : (
            <div style={{ textAlign: "center", padding: 48 }}>
              <PictureAsPdfOutlined style={{ fontSize: 64, color: "var(--text-muted)", marginBottom: 16 }} />
              <p style={{ color: "var(--text-secondary)", fontSize: 15 }}>PDF preview not available inline.</p>
              <a href={url} target="_blank" rel="noreferrer" className="primary-link" style={{ marginTop: 16, display: "inline-flex", gap: 8, fontSize: 15 }}>
                <OpenInNewOutlined style={{ fontSize: 18 }} /> Open PDF
              </a>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

function ReviewModal({
  request,
  initialRemarks,
  onReview,
  onClose,
}: {
  request: KycRow;
  initialRemarks: string;
  onReview: (id: string, action: KycStatus, note: string) => void;
  onClose: () => void;
}) {
  const [note, setNote] = useState(initialRemarks);
  const [actionLoading, setActionLoading] = useState<KycStatus | null>(null);
  const [docOverlay, setDocOverlay] = useState<{ url: string; label: string } | null>(null);

  const docs = [
    { label: "Aadhaar Front", url: request.aadhaarFrontUrl },
    { label: "Aadhaar Back", url: request.aadhaarBackUrl },
    { label: "Age Proof", url: request.ageProofUrl },
  ].filter((d) => d.url) as { label: string; url: string }[];

  return (
    <>
      <div style={{ position: "fixed", inset: 0, zIndex: 500, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(6px)" }} onClick={onClose} />
      <div style={{
        position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
        zIndex: 501, width: "min(820px, 94vw)", maxHeight: "90vh",
        background: "var(--card-bg)", borderRadius: 20, overflow: "hidden",
        border: "1px solid var(--glass-border)", boxShadow: "0 40px 80px rgba(0,0,0,0.5)",
        display: "flex", flexDirection: "column",
      }}>
        {/* Header */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: "1px solid var(--glass-border)" }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 18 }}>KYC Review</h2>
            <span style={{ fontSize: 14, color: "var(--text-secondary)" }}>{request.userName ?? request.userId.slice(-8)}</span>
          </div>
          <button className="btn-compact" type="button" onClick={onClose}><CloseOutlined style={{ fontSize: 18 }} /></button>
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflow: "auto", padding: "20px 24px", display: "flex", flexDirection: "column", gap: 20 }}>

          {/* Meta row */}
          <div style={{ display: "flex", gap: 24, flexWrap: "wrap" }}>
            <div><span className="mini-muted" style={{ fontSize: 11 }}>Submitted</span><br /><strong style={{ fontSize: 14 }}>{request.createdAt ? new Date(request.createdAt).toLocaleString() : "—"}</strong></div>
            <div><span className="mini-muted" style={{ fontSize: 11 }}>Status</span><br /><span className={`badge pill-${request.status.replaceAll("resubmission_required", "resubmission")}`} style={{ fontSize: 13 }}>{request.status.replaceAll("_", " ")}</span></div>
            {request.remarks ? (
              <div style={{ flex: 1 }}><span className="mini-muted" style={{ fontSize: 11 }}>Existing note</span><br /><strong style={{ fontSize: 14 }}>{request.remarks}</strong></div>
            ) : null}
          </div>

          {/* Documents */}
          <div>
            <h4 style={{ fontSize: 14, margin: "0 0 12px", color: "var(--text-secondary)" }}>Documents ({docs.length}/3)</h4>
            <div style={{ display: "grid", gridTemplateColumns: `repeat(${Math.min(docs.length, 3)}, 1fr)`, gap: 16 }}>
              {docs.map((doc) => (
                <div key={doc.label} style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                  <div
                    style={{
                      position: "relative", borderRadius: 12, overflow: "hidden", cursor: "pointer",
                      border: "1px solid var(--glass-border)", background: "rgba(255,255,255,0.03)",
                      aspectRatio: "3/4", display: "grid", placeItems: "center", minHeight: 180,
                      transition: "border-color 0.15s, transform 0.15s",
                    }}
                    onClick={() => setDocOverlay({ url: doc.url, label: doc.label })}
                    onMouseEnter={(e) => { e.currentTarget.style.borderColor = "rgba(139,92,246,0.5)"; e.currentTarget.style.transform = "scale(1.02)"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.borderColor = "var(--glass-border)"; e.currentTarget.style.transform = "scale(1)"; }}
                  >
                    {isImageUrl(doc.url) ? (
                      <img src={doc.url} alt={doc.label} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    ) : (
                      <PictureAsPdfOutlined style={{ fontSize: 40, color: "var(--text-muted)" }} />
                    )}
                    <span style={{
                      position: "absolute", inset: 0, display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                      background: "rgba(0,0,0,0.4)", opacity: 0, transition: "opacity 0.2s",
                      color: "#fff", fontSize: 14, fontWeight: 600,
                    }}>
                      <VisibilityOutlined style={{ fontSize: 18 }} /> View
                    </span>
                  </div>
                  <span className="mini-muted" style={{ fontSize: 12, textAlign: "center" }}>{doc.label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Review note + actions */}
          <div style={{ borderTop: "1px solid var(--glass-border)", paddingTop: 20 }}>
            <h4 style={{ fontSize: 14, margin: "0 0 10px", color: "var(--text-secondary)" }}>Review decision</h4>
            <textarea
              className="input-control"
              rows={3}
              placeholder="Add a note for the user (optional)..."
              value={note}
              onChange={(e) => setNote(e.target.value)}
              disabled={request.status !== "pending" || actionLoading !== null}
              style={{ minHeight: 70, fontSize: 14 }}
            />
            {request.status === "pending" ? (
              <div style={{ display: "flex", gap: 10, marginTop: 14 }}>
                <button
                  className="form-button"
                  type="button"
                  disabled={actionLoading !== null}
                  onClick={() => { setActionLoading("approved"); onReview(rowId(request), "approved", note); }}
                  style={{ fontSize: 14, padding: "10px 20px", flex: 1 }}
                >
                  {actionLoading === "approved" ? "Approving..." : <><CheckCircleOutlineOutlined style={{ fontSize: 18, marginRight: 6 }} /> Approve</>}
                </button>
                <button
                  className="btn-compact btn-compact-danger"
                  type="button"
                  disabled={actionLoading !== null}
                  onClick={() => { setActionLoading("rejected"); onReview(rowId(request), "rejected", note); }}
                  style={{ fontSize: 13, padding: "10px 16px" }}
                >
                  {actionLoading === "rejected" ? "Rejecting..." : <><ErrorOutlineOutlined style={{ fontSize: 16, marginRight: 4 }} /> Reject</>}
                </button>
                <button
                  className="btn-compact"
                  type="button"
                  disabled={actionLoading !== null}
                  onClick={() => { setActionLoading("resubmission_required"); onReview(rowId(request), "resubmission_required", note); }}
                  style={{ fontSize: 13, padding: "10px 16px" }}
                >
                  {actionLoading === "resubmission_required" ? "Requesting..." : <><ReplayOutlined style={{ fontSize: 16, marginRight: 4 }} /> Resubmit</>}
                </button>
              </div>
            ) : (
              <p style={{ color: "var(--text-muted)", fontSize: 13, marginTop: 12 }}>This request has already been reviewed.</p>
            )}
          </div>
        </div>
      </div>

      {docOverlay ? <DocumentOverlay url={docOverlay.url} label={docOverlay.label} onClose={() => setDocOverlay(null)} /> : null}
    </>
  );
}

export function AdminKycPage() {
  const [requests, setRequests] = useState<KycRow[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("loading");
  const [filter, setFilter] = useState<"all" | KycStatus>("pending");
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [reviewTarget, setReviewTarget] = useState<KycRow | null>(null);
  const [pendingReview, setPendingReview] = useState<{ id: string; action: KycStatus } | null>(null);

  async function loadRequests() {
    setStatus("loading");
    try {
      const query = filter === "all" ? "" : `?status=${filter}`;
      const response = await fetch(`/api/admin/kyc${query}`, { cache: "no-store" });
      const data = (await response.json()) as { requests?: KycRow[]; error?: string };
      if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load KYC queue."); toast.error(data.error ?? "Unable to load KYC queue."); return; }
      setRequests(data.requests ?? []);
      setStatus("idle");
    } catch { setStatus("error"); setMessage("Unable to load KYC queue."); toast.error("Unable to load KYC queue."); }
  }

  async function review(id: string, nextStatus: KycStatus, note: string) {
    setMessage("");
    try {
      const adminRemarks = note.trim() || (nextStatus === "approved" ? "Verified by admin." : "Please review submitted documents.");
      const response = await fetch(`/api/admin/kyc/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ status: nextStatus, remarks: adminRemarks }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) { setMessage(data.error ?? "KYC review failed."); toast.error(data.error ?? "KYC review failed."); return; }
      toast.success(`KYC ${nextStatus.replaceAll("_", " ")}.`);
      setRemarks((prev) => { const copy = { ...prev }; delete copy[id]; return copy; });
      setReviewTarget(null);
      await loadRequests();
    } catch { setMessage("KYC review failed."); toast.error("KYC review failed."); }
  }

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const query = filter === "all" ? "" : `?status=${filter}`;
        const response = await fetch(`/api/admin/kyc${query}`, { cache: "no-store" });
        const data = (await response.json()) as { requests?: KycRow[]; error?: string };
        if (ignore) return;
        if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load KYC queue."); toast.error(data.error ?? "Unable to load KYC queue."); return; }
        setRequests(data.requests ?? []);
        setStatus("idle");
      } catch { if (!ignore) { setStatus("error"); setMessage("Unable to load KYC queue."); toast.error("Unable to load KYC queue."); } }
    }
    void load();
    return () => { ignore = true; };
  }, [filter]);

  const counts = useMemo(() => ({
    pending: requests.filter((r) => r.status === "pending").length,
    approved: requests.filter((r) => r.status === "approved").length,
    rejected: requests.filter((r) => r.status === "rejected").length,
    resubmit: requests.filter((r) => r.status === "resubmission_required").length,
  }), [requests]);

  const metrics = [
    { label: "Pending", value: counts.pending, color: "#f59e0b", icon: <HourglassTopOutlined />, sub: "Awaiting review" },
    { label: "Approved", value: counts.approved, color: "#22c55e", icon: <CheckCircleOutlineOutlined />, sub: "Verified users" },
    { label: "Rejected", value: counts.rejected, color: "#ef4444", icon: <ErrorOutlineOutlined />, sub: "Denied requests" },
    { label: "Resubmit", value: counts.resubmit, color: "#f97316", icon: <ReplayOutlined />, sub: "Changes requested" },
  ];

  const loading = status === "loading";

  return (
    <div className="dashboard-content admin-dashboard-content">
      <section className="welcome-row">
        <div>
          <h1>KYC Review Desk</h1>
          <p>Review identity documents, add notes, and approve, reject, or request resubmission.</p>
        </div>
      </section>

      <section className="metric-grid admin-metric-grid" aria-label="KYC metrics">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => <MetricSkeleton key={i} />)
        ) : (
          metrics.map((m) => (
            <article className="metric-card" key={m.label}>
              <span className="dash-icon" aria-hidden="true" style={{ background: `${m.color}22`, boxShadow: `inset 0 0 0 1px ${m.color}33` }}>
                {m.icon}
              </span>
              <span className="mini-muted">{m.label}</span>
              <strong>{m.value}</strong>
              <span className="trend-up">{m.sub}</span>
            </article>
          ))
        )}
      </section>

      <article className="dash-card">
        <div className="welcome-row">
          <h2>KYC Requests</h2>
          <div className="tab-group" style={{ margin: 0 }}>
            {(["pending", "approved", "rejected", "resubmission_required", "all"] as const).map((item) => (
              <button className={`tab-item ${filter === item ? "tab-item-active" : ""}`} key={item} type="button" onClick={() => setFilter(item)} style={{ fontSize: 12, padding: "4px 14px" }}>
                {item === "all" ? "All" : labelByStatus[item]}
              </button>
            ))}
          </div>
        </div>

        {message ? (
          <div className="banner-message banner-message-danger" style={{ marginBottom: 12 }}>{message}</div>
        ) : null}

        <div className="data-table">
          <div className="table-row table-head">
            <span>User</span>
            <span>Submitted</span>
            <span>Status</span>
            <span>Documents</span>
            <span>Note</span>
            <span>Action</span>
          </div>
          {loading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <div className="table-row" key={i}>
                <span><span className="skeleton-bar" style={{ width: 100, height: 16, display: "inline-block" }} /></span>
                <span><span className="skeleton-bar" style={{ width: 90, height: 14, display: "inline-block" }} /></span>
                <span><span className="skeleton-bar" style={{ width: 60, height: 22, display: "inline-block" }} /></span>
                <span><span className="skeleton-bar" style={{ width: 120, height: 40, display: "inline-block" }} /></span>
                <span><span className="skeleton-bar" style={{ width: 80, height: 14, display: "inline-block" }} /></span>
                <span><span className="skeleton-bar" style={{ width: 160, height: 28, display: "inline-block" }} /></span>
              </div>
            ))
          ) : null}
          {!loading && requests.length === 0 ? (
            <div className="table-row"><span style={{ color: "var(--text-secondary)", textAlign: "center", display: "block", padding: 24 }}>No KYC requests found for this filter.</span></div>
          ) : null}
          {requests.map((request) => {
            const id = rowId(request);
            return (
              <div className="table-row" key={id || request.userId}>
                <span className="contest-name" style={{ fontSize: 13 }}>{request.userName ?? request.userId.slice(-8)}</span>
                <span style={{ fontSize: 13, color: "var(--text-secondary)" }}>{request.createdAt ? new Date(request.createdAt).toLocaleDateString() : "—"}</span>
                <span>
                  <span className={`badge pill-${request.status.replaceAll("resubmission_required", "resubmission")}`}>
                    {request.status.replaceAll("_", " ")}
                  </span>
                </span>
                <span>
                  <div style={{ display: "flex", gap: 6 }}>
                    {request.aadhaarFrontUrl ? <span className="pill" style={{ fontSize: 10 }}>Front</span> : null}
                    {request.aadhaarBackUrl ? <span className="pill" style={{ fontSize: 10 }}>Back</span> : null}
                    {request.ageProofUrl ? <span className="pill" style={{ fontSize: 10 }}>Age</span> : null}
                    {!request.aadhaarFrontUrl && !request.aadhaarBackUrl ? <span className="mini-muted" style={{ fontSize: 11 }}>No docs</span> : null}
                  </div>
                </span>
                <span style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: 140, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {request.remarks ?? "—"}
                </span>
                <span>
                  <div style={{ display: "flex", gap: 4, flexWrap: "wrap" }}>
                    <button className="btn-compact btn-compact-primary" type="button" disabled={!id}
                      onClick={() => { setReviewTarget(request); setRemarks((prev) => ({ ...prev, [id]: prev[id] ?? "" })); }}>
                      Review
                    </button>
                    {request.status === "pending" ? (
                      <>
                        <button className="btn-compact" style={{ color: "var(--success)", fontSize: 12 }} type="button" disabled={!id}
                          onClick={() => setPendingReview({ id, action: "approved" })}>
                          Approve
                        </button>
                        <button className="btn-compact" style={{ color: "var(--error)", fontSize: 12 }} type="button" disabled={!id}
                          onClick={() => setPendingReview({ id, action: "rejected" })}>
                          Reject
                        </button>
                      </>
                    ) : null}
                  </div>
                </span>
              </div>
            );
          })}
        </div>
      </article>

      {reviewTarget ? (
        <ReviewModal
          request={reviewTarget}
          initialRemarks={remarks[rowId(reviewTarget)] ?? ""}
          onReview={(id, action, note) => { void review(id, action, note); }}
          onClose={() => setReviewTarget(null)}
        />
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingReview)}
        title={pendingReview?.action === "approved" ? "Approve KYC?" : "Reject KYC?"}
        description={pendingReview?.action === "approved" ? "User will be marked KYC verified and can enroll in contests." : "User will be notified and must re-submit fresh documents."}
        confirmLabel={pendingReview?.action === "approved" ? "Approve" : "Reject"}
        tone={pendingReview?.action === "rejected" ? "danger" : "default"}
        onCancel={() => setPendingReview(null)}
        onConfirm={() => {
          if (!pendingReview) return;
          void review(pendingReview.id, pendingReview.action, "");
          setPendingReview(null);
        }}
      />
    </div>
  );
}
