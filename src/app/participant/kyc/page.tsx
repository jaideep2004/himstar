"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import CheckCircleOutlineOutlined from "@mui/icons-material/CheckCircleOutlineOutlined";
import CloudUploadOutlined from "@mui/icons-material/CloudUploadOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import ErrorOutlineOutlined from "@mui/icons-material/ErrorOutlineOutlined";
import HourglassTopOutlined from "@mui/icons-material/HourglassTopOutlined";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";
import WarningAmberOutlined from "@mui/icons-material/WarningAmberOutlined";
import { MetricSkeleton } from "@/components/ui/workspace";

type UploadField = "aadhaarFront" | "aadhaarBack" | "ageProof";
type KycStatus = "pending" | "approved" | "rejected" | "resubmission_required";

type KycRequest = {
  status: KycStatus;
  aadhaarFrontUrl?: string;
  aadhaarBackUrl?: string;
  ageProofUrl?: string;
  remarks?: string;
  reviewedAt?: string;
  createdAt?: string;
};

const uploadFields: Array<{
  id: UploadField;
  name: string;
  label: string;
  icon: React.ReactNode;
  detail: string;
  required?: boolean;
}> = [
  { id: "aadhaarFront", name: "aadhaarFront", label: "Aadhaar Front", icon: <CloudUploadOutlined />, detail: "JPG, PNG, WEBP, or PDF up to 5 MB.", required: true },
  { id: "aadhaarBack", name: "aadhaarBack", label: "Aadhaar Back", icon: <CloudUploadOutlined />, detail: "Back side must be clear and readable.", required: true },
  { id: "ageProof", name: "ageProof", label: "Age Proof", icon: <DescriptionOutlined />, detail: "Optional if Aadhaar already proves age." },
];

function kycStatusMeta(status?: string, remarks?: string) {
  switch (status) {
    case "approved": return { icon: <CheckCircleOutlineOutlined />, label: "Verified", cls: "pill-soft-success", desc: "Your identity has been verified. You can now enroll in contests.", color: "#22c55e" };
    case "pending": return { icon: <HourglassTopOutlined />, label: "Under Review", cls: "pill-soft-warning", desc: "Your documents are being reviewed by the admin team.", color: "#f59e0b" };
    case "rejected": return { icon: <ErrorOutlineOutlined />, label: "Rejected", cls: "pill-soft-danger", desc: remarks ?? "Your submission was rejected. Please resubmit.", color: "#ef4444" };
    case "resubmission_required": return { icon: <WarningAmberOutlined />, label: "Resubmission Needed", cls: "pill-soft-warning", desc: remarks ?? "Changes requested. Upload corrected documents.", color: "#f59e0b" };
    default: return { icon: <BadgeOutlined />, label: "Not Submitted", cls: "pill-soft-neutral", desc: "Upload Aadhaar front/back to unlock contest enrollment.", color: "var(--text-muted)" };
  }
}

export default function KycPage() {
  const [files, setFiles] = useState<Partial<Record<UploadField, File>>>({});
  const [previews, setPreviews] = useState<Partial<Record<UploadField, string>>>({});
  const [currentKyc, setCurrentKyc] = useState<KycRequest | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let ignore = false;
    async function loadKyc() {
      const response = await fetch("/api/kyc", { cache: "no-store" });
      const data = (await response.json()) as { kyc?: KycRequest | null };
      if (!ignore && response.ok) setCurrentKyc(data.kyc ?? null);
      if (!ignore) setLoading(false);
    }
    void loadKyc();
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    return () => { Object.values(previews).forEach((url) => { if (url) URL.revokeObjectURL(url); }); };
  }, [previews]);

  function handleFileChange(field: UploadField, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFiles((prev) => ({ ...prev, [field]: file }));
    setPreviews((prev) => {
      if (prev[field]) URL.revokeObjectURL(prev[field]!);
      return { ...prev, [field]: file?.type.startsWith("image/") ? URL.createObjectURL(file) : undefined };
    });
  }

  async function uploadFile(field: UploadField) {
    const file = files[field];
    if (!file) return undefined;
    const form = new FormData();
    form.set("file", file);
    const response = await fetch("/api/uploads/local-kyc", { method: "POST", body: form });
    const data = (await response.json()) as { url?: string; error?: string };
    if (!response.ok || !data.url) throw new Error(data.error ?? "Upload failed.");
    return data.url;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("uploading");
    setMessage("");
    try {
      if (!files.aadhaarFront || !files.aadhaarBack) throw new Error("Aadhaar front and back are required.");
      const [aadhaarFrontUrl, aadhaarBackUrl, ageProofUrl] = await Promise.all([
        uploadFile("aadhaarFront"), uploadFile("aadhaarBack"), uploadFile("ageProof"),
      ]);
      const response = await fetch("/api/kyc", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ aadhaarFrontUrl, aadhaarBackUrl, ageProofUrl }),
      });
      const data = (await response.json()) as { error?: string };
      if (!response.ok) throw new Error(data.error ?? "KYC submit failed.");
      setFiles({});
      setPreviews({});
      setStatus("success");
      setMessage("KYC submitted for admin review.");
      const latest = await fetch("/api/kyc", { cache: "no-store" });
      if (latest.ok) { const d = (await latest.json()) as { kyc?: KycRequest | null }; setCurrentKyc(d.kyc ?? null); }
    } catch (error) {
      setStatus("error");
      setMessage(error instanceof Error ? error.message : "KYC submit failed.");
    }
  }

  const kycStatus = currentKyc?.status;
  const isLocked = kycStatus === "pending" || kycStatus === "approved";
  const meta = kycStatusMeta(kycStatus, currentKyc?.remarks);

  if (loading) {
    return (
      <div className="dashboard-content admin-dashboard-content">
        <section className="metric-grid admin-metric-grid">
          {Array.from({ length: 3 }).map((_, i) => <MetricSkeleton key={i} />)}
        </section>
      </div>
    );
  }

  return (
    <div className="dashboard-content admin-dashboard-content">
      <section className="welcome-row">
        <div>
          <h1>Identity Verification</h1>
          <p>Upload your documents to verify your identity and unlock contest enrollment.</p>
        </div>
      </section>

      <section className="metric-grid admin-metric-grid" aria-label="KYC status">
        <article className="metric-card">
          <span className="dash-icon" aria-hidden="true" style={{ background: `${meta.color}22`, boxShadow: `inset 0 0 0 1px ${meta.color}33` }}>
            {meta.icon}
          </span>
          <span className="mini-muted">KYC Status</span>
          <strong>{meta.label}</strong>
          <span className="trend-up">{kycStatus ?? "Pending submission"}</span>
        </article>
        <article className="metric-card">
          <span className="dash-icon" aria-hidden="true" style={{ background: files.aadhaarFront ? "#22c55e22" : "#6b728022", boxShadow: files.aadhaarFront ? "inset 0 0 0 1px #22c55e33" : "inset 0 0 0 1px #6b728033" }}>
            <CloudUploadOutlined />
          </span>
          <span className="mini-muted">Front Upload</span>
          <strong>{files.aadhaarFront?.name ?? "Not selected"}</strong>
          <span className={files.aadhaarFront ? "trend-up" : "trend-down"}>{files.aadhaarFront ? `${(files.aadhaarFront.size / 1024).toFixed(0)} KB` : "Select file"}</span>
        </article>
        <article className="metric-card">
          <span className="dash-icon" aria-hidden="true" style={{ background: files.aadhaarBack ? "#22c55e22" : "#6b728022", boxShadow: files.aadhaarBack ? "inset 0 0 0 1px #22c55e33" : "inset 0 0 0 1px #6b728033" }}>
            <CloudUploadOutlined />
          </span>
          <span className="mini-muted">Back Upload</span>
          <strong>{files.aadhaarBack?.name ?? "Not selected"}</strong>
          <span className={files.aadhaarBack ? "trend-up" : "trend-down"}>{files.aadhaarBack ? `${(files.aadhaarBack.size / 1024).toFixed(0)} KB` : "Select file"}</span>
        </article>
      </section>

      <div className="admin-workspace-grid">
        <div className="admin-main-stack">
          <article className="dash-card">
            <div className="welcome-row">
              <h2>Upload Documents</h2>
              <span className={`pill-soft ${meta.cls}`} style={{ fontSize: 12 }}>
                {meta.icon} {meta.label}
              </span>
            </div>

            <p style={{ color: "var(--text-secondary)", fontSize: 14, margin: "0 0 20px" }}>
              {meta.desc}
            </p>

            {currentKyc?.remarks ? (
              <div style={{ display: "flex", gap: 10, padding: "12px 16px", borderRadius: 10, background: kycStatus === "rejected" ? "rgba(239,68,68,0.08)" : "rgba(245,158,11,0.08)", marginBottom: 20, alignItems: "flex-start" }}>
                <span style={{ color: kycStatus === "rejected" ? "var(--error)" : "var(--warning)", flexShrink: 0, marginTop: 2 }}>{kycStatus === "rejected" ? <ErrorOutlineOutlined /> : <WarningAmberOutlined />}</span>
                <div>
                  <strong style={{ fontSize: 14 }}>Admin remarks</strong>
                  <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>{currentKyc.remarks}</p>
                </div>
              </div>
            ) : null}

            <form className="kyc-form" onSubmit={handleSubmit}>
              <div className="kyc-upload-grid">
                {uploadFields.map((field) => (
                  <label key={field.id} className="kyc-upload">
                    <input
                      accept="image/jpeg,image/png,image/webp,application/pdf"
                      name={field.name}
                      required={field.required}
                      type="file"
                      onChange={(e) => handleFileChange(field.id, e)}
                      disabled={isLocked}
                    />
                    <span className="kyc-upload-icon">{field.icon}</span>
                    {previews[field.id] ? (
                      <img src={previews[field.id]} alt="" style={{ width: "100%", height: 100, objectFit: "cover", borderRadius: 8, marginTop: 4 }} />
                    ) : null}
                    <strong style={{ fontSize: 14 }}>{field.label}</strong>
                    <small>{files[field.id]?.name ?? field.detail}</small>
                  </label>
                ))}
              </div>

              {currentKyc?.aadhaarFrontUrl || currentKyc?.aadhaarBackUrl ? (
                <section style={{ marginTop: 24 }}>
                  <h4 style={{ fontSize: 14, margin: "0 0 12px", color: "var(--text-primary)", display: "flex", alignItems: "center", gap: 8 }}>
                    <BadgeOutlined style={{ fontSize: 16 }} /> Previously submitted
                  </h4>
                  <div className="doc-thumb-grid">
                    {[["Front", currentKyc.aadhaarFrontUrl], ["Back", currentKyc.aadhaarBackUrl], ["Age proof", currentKyc.ageProofUrl]].map(([label, url]) =>
                      url ? (
                        <a href={url} target="_blank" rel="noreferrer" key={label} className="doc-thumb">
                          {String(url).match(/\.(png|jpe?g|webp)(\?|$)/i) ? <img src={String(url)} alt={`${label}`} /> : <DescriptionOutlined style={{ fontSize: 28 }} />}
                          <span className="doc-thumb-label">{label}</span>
                        </a>
                      ) : null
                    )}
                  </div>
                </section>
              ) : null}

              {message ? (
                <p className={`auth-message auth-message-${status === "error" ? "error" : "success"}`} style={{ marginTop: 16 }} aria-live="polite">
                  {message}
                </p>
              ) : null}

              <button className="form-button" type="submit" disabled={status === "uploading" || isLocked} style={{ marginTop: 18 }}>
                {status === "uploading" ? "Uploading..."
                  : kycStatus === "resubmission_required" ? "Resubmit KYC"
                  : "Submit KYC"}
                <span aria-hidden="true"> &rarr;</span>
              </button>
            </form>
          </article>
        </div>

        <aside className="admin-side-stack">
          <section className="side-panel">
            <div className="welcome-row">
              <h2>Requirements</h2>
            </div>
            <div style={{ display: "grid", gap: 12, fontSize: 13, color: "var(--text-secondary)" }}>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ color: "var(--primary)", fontSize: 16, flexShrink: 0 }}>1</span>
                <div><strong style={{ color: "var(--text-primary)" }}>Aadhaar Front</strong><br />Clear photo of the front side.</div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ color: "var(--primary)", fontSize: 16, flexShrink: 0 }}>2</span>
                <div><strong style={{ color: "var(--text-primary)" }}>Aadhaar Back</strong><br />Back side with address details.</div>
              </div>
              <div style={{ display: "flex", gap: 10, alignItems: "flex-start" }}>
                <span style={{ color: "var(--text-muted)", fontSize: 16, flexShrink: 0 }}>3</span>
                <div><strong style={{ color: "var(--text-primary)" }}>Age Proof (Optional)</strong><br />Additional age verification document.</div>
              </div>
            </div>
          </section>
          <section className="side-panel">
            <h2>After Submission</h2>
            <div className="system-list">
              <div className="system-item">
                <span className="system-left"><span className="mini-square"><HourglassTopOutlined /></span>Review</span>
                <span>~24-48 hrs</span>
              </div>
              <div className="system-item">
                <span className="system-left"><span className="mini-square"><CheckCircleOutlineOutlined /></span>Approved</span>
                <span>Enroll now</span>
              </div>
              <div className="system-item">
                <span className="system-left"><span className="mini-square"><ShieldOutlined /></span>Secure</span>
                <span>Encrypted</span>
              </div>
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
