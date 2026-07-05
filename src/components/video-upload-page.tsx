"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import CloudUploadOutlined from "@mui/icons-material/CloudUploadOutlined";
import InsertDriveFileOutlined from "@mui/icons-material/InsertDriveFileOutlined";
import { StatusPill } from "@/components/ui/workspace";
import { toast } from "sonner";

type Enrollment = { contestId: string; status: string };
type Contest = { _id?: string; title: string; slug: string; state: string };
type Round = { _id?: string; title: string; roundNumber: number; state: string };
type Video = {
  _id?: string;
  contestId: string;
  roundId: string;
  videoUrl: string;
  thumbnailUrl?: string;
  durationSeconds: number;
  status: string;
  rejectionReason?: string;
};

const ALLOWED_TYPES = ["video/mp4", "video/quicktime", "video/webm"];
const MAX_SIZE = 250 * 1024 * 1024;
const ALLOWED_EXTENSIONS = [".mp4", ".mov", ".qt", ".webm"];

function formatSize(bytes: number): string {
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function VideoPreview({ file }: { file: File }) {
  const objectUrl = useMemo(() => URL.createObjectURL(file), [file]);

  useEffect(() => {
    return () => URL.revokeObjectURL(objectUrl);
  }, [objectUrl]);

  if (!objectUrl) return null;

  return (
    <video
      src={objectUrl}
      controls
      playsInline
      preload="metadata"
      className="upload-preview-video"
      onLoadedMetadata={(e) => {
        const video = e.currentTarget;
        if (video.duration === Infinity || !isFinite(video.duration)) {
          video.currentTime = 1;
        }
      }}
    />
  );
}

function UploadZone({
  file,
  uploading,
  onSelect,
  onClear,
}: {
  file: File | null;
  uploading: boolean;
  onSelect: (f: File) => void;
  onClear: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);

  function validateAndSet(f: File) {
    const ext = "." + f.name.split(".").pop()?.toLowerCase();
    if (!ALLOWED_TYPES.includes(f.type) && !ALLOWED_EXTENSIONS.includes(ext)) {
      toast.error(`Unsupported format. Use MP4, MOV, or WebM.`);
      return;
    }
    if (f.size > MAX_SIZE) {
      toast.error(`File too large (${formatSize(f.size)}). Max 250 MB.`);
      return;
    }
    onSelect(f);
  }

  return (
    <div
      className={`upload-zone ${dragging ? "upload-zone-dragover" : ""} ${file ? "upload-zone-has-file" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={(e) => { e.preventDefault(); setDragging(false); const f = e.dataTransfer.files[0]; if (f) validateAndSet(f); }}
      onClick={() => !file && !uploading && inputRef.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => { if ((e.key === "Enter" || e.key === " ") && !file && !uploading) { e.preventDefault(); inputRef.current?.click(); } }}
      aria-label="Upload video file"
    >
      <input
        ref={inputRef}
        type="file"
        accept="video/mp4,video/quicktime,video/webm,.mp4,.mov,.qt,.webm"
        hidden
        disabled={uploading}
        onChange={(e) => { const f = e.target.files?.[0]; if (f) validateAndSet(f); e.target.value = ""; }}
      />
      {file ? (
        <div className="upload-zone-file">
          <div className="upload-zone-preview">
            <VideoPreview file={file} />
          </div>
          <div className="upload-zone-meta">
            <strong>{file.name}</strong>
            <span>{formatSize(file.size)}</span>
            {!uploading && (
              <button
                type="button"
                className="ghost-link upload-zone-clear"
                onClick={(e) => { e.stopPropagation(); onClear(); }}
              >
                Remove
              </button>
            )}
          </div>
        </div>
      ) : (
        <div className="upload-zone-empty">
          <span className="upload-zone-icon">
            <CloudUploadOutlined />
          </span>
          <strong>Drop video here or click to browse</strong>
          <p>MP4, MOV, WebM &middot; Max 250 MB &middot; 30&ndash;90 seconds</p>
        </div>
      )}
    </div>
  );
}

function UploadProgress({ progress }: { progress: number }) {
  return (
    <div className="upload-progress-wrap">
      <div className="upload-progress-bar">
        <div className="upload-progress-fill" style={{ inlineSize: `${progress}%` }} />
      </div>
      <span className="upload-progress-label">
        {progress < 100 ? `Uploading ${progress}%` : "Processing..."}
      </span>
    </div>
  );
}

export function VideoUploadPage() {
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [uploadPhase, setUploadPhase] = useState<"idle" | "getting-url" | "uploading" | "submitting" | "done">("idle");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [message, setMessage] = useState("");
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [contests, setContests] = useState<Contest[]>([]);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [selectedContestId, setSelectedContestId] = useState("");
  const [selectedRoundId, setSelectedRoundId] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);

  const selectedContest = useMemo(
    () => contests.find((c) => c._id === selectedContestId),
    [contests, selectedContestId],
  );

  async function loadVideos() {
    const res = await fetch("/api/videos/me", { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { videos?: Video[] };
      setVideos(data.videos ?? []);
    }
  }

  useEffect(() => {
    let ignore = false;
    async function load() {
      const [enrRes, conRes, vidRes] = await Promise.all([
        fetch("/api/participant/enrollments", { cache: "no-store" }),
        fetch("/api/contests", { cache: "no-store" }),
        fetch("/api/videos/me", { cache: "no-store" }),
      ]);
      if (ignore) return;
      if (enrRes.ok) {
        const d = (await enrRes.json()) as { enrollments?: Enrollment[] };
        setEnrollments(d.enrollments ?? []);
      }
      if (conRes.ok) {
        const d = (await conRes.json()) as { contests?: Contest[] };
        setContests(d.contests ?? []);
      }
      if (vidRes.ok) {
        const d = (await vidRes.json()) as { videos?: Video[] };
        setVideos(d.videos ?? []);
      }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    if (!selectedContest) return;
    const slug = selectedContest.slug;
    let ignore = false;
    async function loadRounds() {
      const res = await fetch(`/api/contests/${slug}`, { cache: "no-store" });
      const d = (await res.json()) as { rounds?: Round[] };
      if (!ignore && res.ok) setRounds(d.rounds ?? []);
    }
    void loadRounds();
    return () => { ignore = true; };
  }, [selectedContest]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!videoFile || !selectedContestId || !selectedRoundId) return;

    setUploadPhase("getting-url");
    setMessage("");

    try {
      // 1. get presigned URL from server
      const urlRes = await fetch("/api/videos/upload-url", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contestId: selectedContestId,
          roundId: selectedRoundId,
          fileName: videoFile.name,
          mimeType: videoFile.type || "video/mp4",
          sizeBytes: videoFile.size,
          durationSeconds: 60,
        }),
      });
      if (!urlRes.ok) {
        const errData = (await urlRes.json()) as { error?: string };
        throw new Error(errData.error ?? "Failed to get upload URL.");
      }
      const { uploadUrl, videoUrl } = (await urlRes.json()) as { uploadUrl: string; videoUrl: string };

      // 2. upload file directly to S3 with progress
      setUploadPhase("uploading");
      await uploadToS3(uploadUrl, videoFile);

      // 3. submit video metadata
      setUploadPhase("submitting");
      const submitRes = await fetch("/api/videos/submit", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          contestId: selectedContestId,
          roundId: selectedRoundId,
          videoUrl,
          durationSeconds: 60,
        }),
      });
      if (!submitRes.ok) {
        const errData = (await submitRes.json()) as { error?: string };
        throw new Error(errData.error ?? "Submission failed.");
      }

      setUploadPhase("done");
      setStatus("success");
      setMessage("Video submitted for moderation.");
      toast.success("Video submitted for moderation.");
      event.currentTarget.reset();
      setVideoFile(null);
      setSelectedContestId("");
      setSelectedRoundId("");
      setRounds([]);
      await loadVideos();
    } catch (err) {
      setStatus("error");
      const msg = err instanceof Error ? err.message : "Upload failed.";
      setMessage(msg);
      toast.error(msg);
      setUploadPhase("idle");
    }
  }

  function uploadToS3(url: string, file: File): Promise<void> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("PUT", url);
      xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");

      xhr.upload.addEventListener("progress", (e) => {
        if (e.lengthComputable) {
          setUploadProgress(Math.round((e.loaded / e.total) * 100));
        }
      });

      xhr.addEventListener("load", () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve();
        } else {
          reject(new Error(`Upload failed (${xhr.status}).`));
        }
      });

      xhr.addEventListener("error", () => reject(new Error("Network error during upload.")));
      xhr.addEventListener("abort", () => reject(new Error("Upload aborted.")));
      xhr.send(file);
    });
  }

  const isSubmitting = uploadPhase !== "idle";
  const enrolledContests = contests.filter((c) =>
    enrollments.some((e) => e.contestId === c._id && e.status !== "cancelled"),
  );

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Submission studio</p>
        <h1>My Submissions</h1>
        <p className="page-head-desc">Upload a video file directly. Select enrolled contest and round, then submit for moderation.</p>
      </div>

      <section className="contest-row-grid" style={{ marginTop: 18 }}>
        <section className="card-elevated" style={{ padding: 20 }}>
          <form onSubmit={handleSubmit} style={{ display: "grid", gap: 18 }}>
            <div className="input-field">
              <label>Video file</label>
              <UploadZone
                file={videoFile}
                uploading={isSubmitting}
                onSelect={setVideoFile}
                onClear={() => setVideoFile(null)}
              />
            </div>

            {(uploadPhase === "uploading" || uploadPhase === "getting-url") && (
              <UploadProgress
                progress={uploadPhase === "getting-url" ? 0 : uploadProgress}
              />
            )}

            <div className="input-field">
              <label>Contest</label>
              <select
                value={selectedContestId}
                onChange={(e) => { setSelectedContestId(e.target.value); setSelectedRoundId(""); setRounds([]); }}
                required
                disabled={isSubmitting}
                className="input-control"
              >
                <option value="" disabled>Select enrolled contest</option>
                {enrolledContests.map((c) => (
                  <option value={c._id} key={c._id}>{c.title}</option>
                ))}
              </select>
            </div>

            <div className="input-field">
              <label>Round</label>
              <select
                value={selectedRoundId}
                onChange={(e) => setSelectedRoundId(e.target.value)}
                required
                disabled={!selectedContestId || isSubmitting}
                className="input-control"
              >
                <option value="">Select round</option>
                {rounds.map((r) => (
                  <option value={r._id} key={r._id}>{r.title} &middot; {r.state}</option>
                ))}
              </select>
            </div>

            {message ? (
              <div className={`banner-message ${status === "error" ? "banner-message-error" : "banner-message-success"}`}>
                {message}
              </div>
            ) : null}

            <button
              className="btn-compact btn-compact-primary"
              type="submit"
              disabled={isSubmitting || !videoFile || enrolledContests.length === 0}
              style={{ alignSelf: "flex-start" }}
            >
              {uploadPhase === "getting-url" ? "Preparing upload..." :
               uploadPhase === "uploading" ? `Uploading ${uploadProgress}%...` :
               uploadPhase === "submitting" ? "Submitting..." :
               "Upload & Submit for Review"}
            </button>
          </form>
        </section>

        <div className="table-wrap">
          <table className="table-inner">
            <thead><tr><th>Video</th><th>Contest</th><th>Round</th><th>Status</th></tr></thead>
            <tbody>
              {videos.length === 0 ? (
                <tr><td colSpan={4} style={{ textAlign: "center", padding: 24, color: "var(--text-secondary)" }}>
                  <InsertDriveFileOutlined style={{ fontSize: 18, verticalAlign: "middle", marginRight: 8 }} />No submissions yet.
                </td></tr>
              ) : null}
              {videos.map((v, idx) => (
                <tr key={v._id ?? v.videoUrl} style={{ animation: `fadeSlideIn 0.2s ease ${idx * 0.04}s both` }}>
                  <td>
                    <a className="ghost-link" href={v.videoUrl} target="_blank" rel="noreferrer">Open video</a>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{v.durationSeconds}s{v.rejectionReason ? ` · ${v.rejectionReason}` : ""}</div>
                  </td>
                  <td>{contests.find((c) => c._id === v.contestId)?.title ?? v.contestId}</td>
                  <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>{v.roundId}</td>
                  <td><StatusPill value={v.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </main>
  );
}
