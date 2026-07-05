"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useMemo, useState } from "react";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import { toast } from "sonner";
import {
  ConfirmDialog,
  DataPanel,
} from "@/components/ui/workspace";

type KycRow = {
  _id?: string;
  userId: string;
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
  pending: "Under review",
  approved: "Approved",
  rejected: "Rejected",
  resubmission_required: "Resubmit",
};

export function AdminKycPage() {
  const [requests, setRequests] = useState<KycRow[]>([]);
  const [status, setStatus] = useState<"idle" | "loading" | "error">("loading");
  const [filter, setFilter] = useState<"all" | KycStatus>("pending");
  const [remarks, setRemarks] = useState<Record<string, string>>({});
  const [message, setMessage] = useState("");
  const [selectedRequest, setSelectedRequest] = useState<KycRow | null>(null);
  const [pendingReview, setPendingReview] = useState<{ id: string; action: KycStatus } | null>(null);

  async function loadRequests() {
    setStatus("loading");
    const query = filter === "all" ? "" : `?status=${filter}`;
    const response = await fetch(`/api/admin/kyc${query}`, { cache: "no-store" });
    const data = (await response.json()) as { requests?: KycRow[]; error?: string };
    if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load KYC queue."); toast.error(data.error ?? "Unable to load KYC queue."); return; }
    setRequests(data.requests ?? []);
    setStatus("idle");
  }

  async function review(id: string, nextStatus: KycStatus) {
    setMessage("");
    const adminRemarks = remarks[id]?.trim();
    const response = await fetch(`/api/admin/kyc/${id}`, {
      method: "PATCH",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        status: nextStatus,
        remarks: adminRemarks || (nextStatus === "approved" ? "Verified by admin." : "Please review submitted documents."),
      }),
    });
    const data = (await response.json()) as { error?: string };
    if (!response.ok) { setMessage(data.error ?? "KYC review failed."); toast.error(data.error ?? "KYC review failed."); return; }
    toast.success(`KYC ${nextStatus.replaceAll("_", " ")}.`);
    await loadRequests();
  }

  useEffect(() => {
    let ignore = false;
    async function load() {
      const query = filter === "all" ? "" : `?status=${filter}`;
      const response = await fetch(`/api/admin/kyc${query}`, { cache: "no-store" });
      const data = (await response.json()) as { requests?: KycRow[]; error?: string };
      if (ignore) return;
      if (!response.ok) { setStatus("error"); setMessage(data.error ?? "Unable to load KYC queue."); toast.error(data.error ?? "Unable to load KYC queue."); return; }
      setRequests(data.requests ?? []);
      setStatus("idle");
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

  function kycPillClass(s: string): string {
    const map: Record<string, string> = {
      approved: "pill-soft-success",
      pending: "pill-soft-warning",
      rejected: "pill-soft-danger",
      resubmission_required: "pill-soft-warning",
    };
    return map[s] ?? "pill-soft-neutral";
  }

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Identity queue</p>
        <h1>KYC Review Desk</h1>
        <p className="page-head-desc">View submitted identity documents, add review notes, and approve, reject, or request resubmission.</p>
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
          <span className="hero-stat-detail">Verified</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Rejected</span>
          <strong className="hero-stat-value" style={{ color: "#ef4444" }}>{counts.rejected}</strong>
          <span className="hero-stat-detail">Denied</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Resubmit</span>
          <strong className="hero-stat-value" style={{ color: "#f97316" }}>{counts.resubmit}</strong>
          <span className="hero-stat-detail">Changes requested</span>
        </article>
      </div>

      <div className="data-actions">
        <div className="tab-group">
          {(["pending", "approved", "rejected", "resubmission_required", "all"] as const).map((item) => (
            <button className={`tab-item ${filter === item ? "tab-item-active" : ""}`} key={item} type="button" onClick={() => setFilter(item)}>
              {item === "all" ? "All" : labelByStatus[item]}
            </button>
          ))}
        </div>
      </div>

      <DataPanel title="KYC Requests" description="Click a row to inspect documents and review actions.">
        <div className="table-wrap">
          <table className="table-inner">
            <thead>
              <tr>
                <th>User</th>
                <th>Submitted</th>
                <th>Status</th>
                <th>Documents</th>
                <th>Note</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {status === "loading" ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    <td><span className="skeleton-bar" style={{ width: "50%", height: 18, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 90, height: 14, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 60, height: 22, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 140, height: 50, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: "50%", height: 14, display: "inline-block" }} /></td>
                    <td><span className="skeleton-bar" style={{ width: 120, height: 30, display: "inline-block" }} /></td>
                  </tr>
                ))
              ) : null}
              {status === "idle" && requests.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No KYC requests found.</td></tr>
              ) : null}
              {requests.map((request) => {
                const id = rowId(request);
                return (
                  <tr key={id || request.userId} onClick={() => setSelectedRequest(request)} style={{ cursor: "pointer" }}>
                    <td><strong>{request.userId}</strong></td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{request.createdAt ? new Date(request.createdAt).toLocaleString() : "—"}</td>
                    <td><span className={`pill-soft ${kycPillClass(request.status)}`}>{request.status.replaceAll("_", " ")}</span></td>
                    <td>
                      <div className="doc-thumb-grid">
                        {[["Front", request.aadhaarFrontUrl], ["Back", request.aadhaarBackUrl], ["Age", request.ageProofUrl]].map(([label, url]) =>
                          url ? (
                            <a className="doc-thumb" href={url} target="_blank" rel="noreferrer" key={label}>
                              {isImageUrl(url) ? <img src={url} alt={`${label} document`} /> : <span className="doc-thumb-label" style={{ fontSize: 10 }}>PDF</span>}
                              <span className="doc-thumb-label">{label}</span>
                            </a>
                          ) : null,
                        )}
                        {!request.aadhaarFrontUrl && !request.aadhaarBackUrl ? <span style={{ fontSize: 12, color: "var(--text-muted)" }}>No docs</span> : null}
                      </div>
                    </td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)", maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {request.remarks ?? "—"}
                    </td>
                    <td>
                      <div style={{ display: "flex", gap: 6 }}>
                        <button className="btn-compact btn-compact-primary" type="button" disabled={!id || request.status !== "pending"}
                          onClick={(e) => { e.stopPropagation(); setPendingReview({ id, action: "approved" }); }}>
                          Approve
                        </button>
                        <button className="btn-compact btn-compact-danger" type="button" disabled={!id || request.status !== "pending"}
                          onClick={(e) => { e.stopPropagation(); setPendingReview({ id, action: "rejected" }); }}>
                          Reject
                        </button>
                        <button className="btn-compact" type="button" disabled={!id || request.status !== "pending"}
                          onClick={(e) => { e.stopPropagation(); setPendingReview({ id, action: "resubmission_required" }); }}>
                          Resubmit
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {message && status === "error" ? (
          <div className="banner-message banner-message-danger" style={{ marginTop: 12 }}>{message}</div>
        ) : null}
      </DataPanel>

      {selectedRequest ? (
        <>
          <aside className="card-accent-top" style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 80, width: "min(520px, 90vw)", maxHeight: "80vh", overflow: "auto", padding: 24 }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "start", marginBottom: 16 }}>
              <div>
                <h3 style={{ fontSize: 18, margin: 0 }}>{selectedRequest.userId}</h3>
                <p style={{ fontSize: 13, color: "var(--text-muted)", margin: 0 }}>
                  Submitted {selectedRequest.createdAt ? new Date(selectedRequest.createdAt).toLocaleString() : "—"}
                </p>
              </div>
              <button className="btn-compact" type="button" onClick={() => setSelectedRequest(null)}><CloseOutlined style={{ fontSize: 16 }} /></button>
            </div>
            <hr className="section-divider" />

            <div className="detail-grid">
              <div className="detail-item"><dt>Status</dt><dd><span className={`pill-soft ${kycPillClass(selectedRequest.status)}`}>{selectedRequest.status.replaceAll("_", " ")}</span></dd></div>
              {selectedRequest.remarks ? <div className="detail-item"><dt>Admin note</dt><dd>{selectedRequest.remarks}</dd></div> : null}
            </div>

            <h4 style={{ fontSize: 14, margin: "16px 0 8px", color: "var(--text-primary)" }}>Documents</h4>
            <div className="doc-thumb-grid">
              {[["Aadhaar front", selectedRequest.aadhaarFrontUrl], ["Aadhaar back", selectedRequest.aadhaarBackUrl], ["Age proof", selectedRequest.ageProofUrl]].map(([label, url]) =>
                url ? (
                  <div key={label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                    <a className="doc-thumb" href={url} target="_blank" rel="noreferrer">
                      {isImageUrl(url) ? <img src={url} alt={`${label} document`} /> : <span className="doc-thumb-label">PDF</span>}
                    </a>
                    <span className="doc-thumb-label">{label}</span>
                  </div>
                ) : null,
              )}
            </div>

            {selectedRequest.status === "pending" ? (
              <>
                <h4 style={{ fontSize: 14, margin: "16px 0 8px", color: "var(--text-primary)" }}>Review note</h4>
                <textarea
                  className="input-control"
                  rows={3}
                  placeholder="Add a note for the user..."
                  value={remarks[rowId(selectedRequest)] ?? ""}
                  onChange={(e) => setRemarks((prev) => ({ ...prev, [rowId(selectedRequest)]: e.target.value }))}
                  style={{ minHeight: 80 }}
                />
                <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                  <button className="btn-compact btn-compact-primary" type="button" onClick={() => { void review(rowId(selectedRequest), "approved"); setSelectedRequest(null); }}>Approve</button>
                  <button className="btn-compact btn-compact-danger" type="button" onClick={() => { void review(rowId(selectedRequest), "rejected"); setSelectedRequest(null); }}>Reject</button>
                  <button className="btn-compact" type="button" onClick={() => { void review(rowId(selectedRequest), "resubmission_required"); setSelectedRequest(null); }}>Request resubmission</button>
                </div>
              </>
            ) : null}
          </aside>
          <div style={{ position: "fixed", inset: 0, zIndex: 70, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }} onClick={() => setSelectedRequest(null)} />
        </>
      ) : null}

      <ConfirmDialog
        open={Boolean(pendingReview)}
        title={pendingReview?.action === "approved" ? "Approve KYC?" : pendingReview?.action === "rejected" ? "Reject KYC?" : "Request resubmission?"}
        description={pendingReview?.action === "approved" ? "User will be marked KYC verified and can enroll in contests." : pendingReview?.action === "rejected" ? "User will be notified and must re-submit fresh documents." : "User will be asked to upload corrected documents."}
        confirmLabel={pendingReview?.action === "approved" ? "Approve" : pendingReview?.action === "rejected" ? "Reject" : "Request resubmission"}
        tone={pendingReview?.action === "rejected" ? "danger" : "default"}
        onCancel={() => setPendingReview(null)}
        onConfirm={() => {
          if (!pendingReview) return;
          void review(pendingReview.id, pendingReview.action);
          setSelectedRequest(null);
          setPendingReview(null);
        }}
      />
    </main>
  );
}
