"use client";

/* eslint-disable @next/next/no-img-element */
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import BadgeOutlined from "@mui/icons-material/BadgeOutlined";
import CloudUploadOutlined from "@mui/icons-material/CloudUploadOutlined";
import DescriptionOutlined from "@mui/icons-material/DescriptionOutlined";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";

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
  detail: string;
  required?: boolean;
}> = [
  { id: "aadhaarFront", name: "aadhaarFront", label: "Aadhaar front", detail: "JPG, PNG, WEBP, or PDF up to 5 MB.", required: true },
  { id: "aadhaarBack", name: "aadhaarBack", label: "Aadhaar back", detail: "Back side must be clear and readable.", required: true },
  { id: "ageProof", name: "ageProof", label: "Age proof", detail: "Optional if Aadhaar already proves age." },
];

function kycPillClass(s?: string): string {
  const map: Record<string, string> = {
    approved: "pill-soft-success",
    pending: "pill-soft-warning",
    rejected: "pill-soft-danger",
    resubmission_required: "pill-soft-warning",
  };
  return s ? (map[s] ?? "pill-soft-neutral") : "pill-soft-neutral";
}

export default function KycPage() {
  const [files, setFiles] = useState<Partial<Record<UploadField, File>>>({});
  const [previews, setPreviews] = useState<Partial<Record<UploadField, string>>>({});
  const [currentKyc, setCurrentKyc] = useState<KycRequest | null>(null);
  const [status, setStatus] = useState<"idle" | "uploading" | "success" | "error">("idle");
  const [message, setMessage] = useState("");

  useEffect(() => {
    let ignore = false;
    async function loadKyc() {
      const response = await fetch("/api/kyc", { cache: "no-store" });
      const data = (await response.json()) as { kyc?: KycRequest | null };
      if (!ignore && response.ok) setCurrentKyc(data.kyc ?? null);
    }
    void loadKyc();
    return () => { ignore = true; };
  }, []);

  function handleFileChange(field: UploadField, event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    setFiles((prev) => ({ ...prev, [field]: file }));
    setPreviews((prev) => {
      if (prev[field]) URL.revokeObjectURL(prev[field]!);
      return { ...prev, [field]: file?.type.startsWith("image/") ? URL.createObjectURL(file) : undefined };
    });
  }

  useEffect(() => {
    return () => { Object.values(previews).forEach((url) => { if (url) URL.revokeObjectURL(url); }); };
  }, [previews]);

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

  return (
    <main className="ops-page">
      <section className="section-header" style={{ borderBottom: "1px solid var(--border)", paddingBottom: 16, marginBottom: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ width: 44, height: 44, borderRadius: 12, background: "var(--primary)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", flex: "0 0 44px" }}>
            <ShieldOutlined />
          </span>
          <div>
            <p style={{ fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.08em", color: "var(--primary)", margin: 0 }}>Identity verification</p>
            <h1 style={{ fontSize: 28, margin: 0 }}>Verify your profile</h1>
            <p style={{ margin: "2px 0 0", color: "var(--text-secondary)", fontSize: 14 }}>Upload identity documents for admin review.</p>
          </div>
        </div>
      </section>

      <section className="card-elevated" style={{ width: "min(720px, 100%)", marginBottom: 24, padding: 24 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
          <span style={{ width: 36, height: 36, borderRadius: 10, background: "var(--surface-secondary)", display: "flex", alignItems: "center", justifyContent: "center", flex: "0 0 36px" }}>
            <BadgeOutlined style={{ fontSize: 18, color: "var(--primary)" }} />
          </span>
          <div>
            <h2 style={{ fontSize: 20, margin: 0 }}>Identity documents</h2>
            <p style={{ margin: "2px 0 0", color: "var(--text-secondary)", fontSize: 13 }}>Submit readable files. Admin can approve, reject, or request resubmission.</p>
          </div>
        </div>

        <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "12px 16px", borderRadius: 10, background: "var(--surface-secondary)", marginBottom: 20 }}>
          <span className={`pill-soft ${kycPillClass(kycStatus)}`} style={{ fontSize: 12 }}>
            {kycStatus?.replaceAll("_", " ") ?? "not submitted"}
          </span>
          <div style={{ flex: 1 }}>
            <strong style={{ fontSize: 14 }}>
              {kycStatus === "approved" ? "Verification complete"
                : kycStatus === "pending" ? "Under admin review"
                : kycStatus === "resubmission_required" ? "Resubmission needed"
                : kycStatus === "rejected" ? "Rejected"
                : "Ready for first submission"}
            </strong>
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>
              {currentKyc?.remarks ??
                (currentKyc?.createdAt ? `Submitted ${new Date(currentKyc.createdAt).toLocaleString()}` : "Upload Aadhaar front/back to unlock contest enrollment.")}
            </p>
          </div>
        </div>

        <form className="auth-form editor-form" onSubmit={handleSubmit}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 12 }}>
            {uploadFields.map((field) => (
              <label key={field.id} className="kyc-upload" style={{
                display: "flex", flexDirection: "column", alignItems: "center", gap: 8, padding: 20, borderRadius: 12,
                border: "2px dashed var(--border)", cursor: "pointer", textAlign: "center", transition: "border-color 0.15s",
                position: "relative", overflow: "hidden",
              }}>
                <input
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  name={field.name}
                  required={field.required}
                  type="file"
                  style={{ position: "absolute", inset: 0, opacity: 0, cursor: "pointer" }}
                  onChange={(e) => handleFileChange(field.id, e)}
                  disabled={isLocked}
                />
                <span style={{ color: "var(--primary)" }}>
                  {field.id === "ageProof" ? <DescriptionOutlined /> : <CloudUploadOutlined />}
                </span>
                {previews[field.id] ? (
                  <img src={previews[field.id]} alt="" style={{ width: "100%", height: 100, objectFit: "cover", borderRadius: 8 }} />
                ) : null}
                <strong style={{ fontSize: 14 }}>{field.label}</strong>
                <small style={{ fontSize: 11, color: "var(--text-muted)", lineHeight: 1.3 }}>{files[field.id]?.name ?? field.detail}</small>
              </label>
            ))}
          </div>

          {currentKyc?.aadhaarFrontUrl || currentKyc?.aadhaarBackUrl ? (
            <section style={{ marginTop: 20 }}>
              <h4 style={{ fontSize: 14, margin: "0 0 8px", color: "var(--text-primary)" }}>Previously submitted</h4>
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

          <button className="form-button" type="submit" disabled={status === "uploading" || isLocked} style={{ marginTop: 16 }}>
            {status === "uploading" ? "Uploading..."
              : kycStatus === "resubmission_required" ? "Resubmit KYC"
              : "Submit KYC"}
            <span aria-hidden="true"> &rarr;</span>
          </button>
        </form>
      </section>
    </main>
  );
}
