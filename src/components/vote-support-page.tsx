"use client";

import { useEffect, useMemo, useState } from "react";
import ContentCopyOutlined from "@mui/icons-material/ContentCopyOutlined";
import HowToVoteOutlined from "@mui/icons-material/HowToVoteOutlined";
import { toast } from "sonner";
import { ActionBar, EmptyState, StatusPill } from "@/components/ui/workspace";
import { toLocalUrl } from "@/lib/urls";

type Contest = { _id?: string; title: string; slug: string; state: string };
type Round = { _id?: string; title: string; state: string };
type Video = {
  _id?: string;
  contestId: string;
  roundId: string;
  participantId: string;
  videoUrl: string;
  thumbnailUrl?: string;
  status: string;
};
type VideoComment = { _id?: string; videoId: string; userId: string; body: string; createdAt?: string };

function readFeedQuery() {
  if (typeof window === "undefined") return { contest: "", roundId: "", participantId: "" };
  const params = new URLSearchParams(window.location.search);
  return { contest: params.get("contest") ?? "", roundId: params.get("roundId") ?? "", participantId: params.get("participantId") ?? "" };
}

export function VoteSupportPage({ viewerMode = false }: { viewerMode?: boolean }) {
  const [query] = useState(readFeedQuery);
  const [contests, setContests] = useState<Contest[]>([]);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [videos, setVideos] = useState<Video[]>([]);
  const [commentsByVideo, setCommentsByVideo] = useState<Record<string, VideoComment[]>>({});
  const [selectedSlug, setSelectedSlug] = useState(query.contest);
  const [selectedRoundId, setSelectedRoundId] = useState(query.roundId);
  const [activeVideoId, setActiveVideoId] = useState("");
  const [message, setMessage] = useState("");
  const [authRequired, setAuthRequired] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");

  useEffect(() => {
    let ignore = false;
    async function load() {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { id?: string; user?: { id: string } };
        if (!ignore) setCurrentUserId(data.id ?? data.user?.id ?? "");
      }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  const isOwnVideo = (video: Video) => currentUserId && video.participantId === currentUserId;

  const selectedContest = useMemo(() => contests.find((c) => c.slug === selectedSlug), [contests, selectedSlug]);

  useEffect(() => {
    let ignore = false;
    async function load() {
      const res = await fetch("/api/contests", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { contests?: Contest[] };
        if (!ignore) {
          const rows = data.contests ?? [];
          setContests(rows);
          if (!selectedSlug && rows[0]) setSelectedSlug(rows[0].slug);
        }
      }
    }
    void load();
    return () => { ignore = true; };
  }, [selectedSlug]);

  useEffect(() => {
    if (!selectedSlug) return;
    let ignore = false;
    async function load() {
      const res = await fetch(`/api/contests/${selectedSlug}`, { cache: "no-store" });
      const data = (await res.json()) as { rounds?: Round[] };
      if (!ignore && res.ok) {
        const rows = data.rounds ?? [];
        setRounds(rows);
        if (!selectedRoundId && rows[0]?._id) setSelectedRoundId(rows[0]._id);
      }
    }
    void load();
    return () => { ignore = true; };
  }, [selectedSlug, selectedRoundId]);

  async function loadComments(videoId: string) {
    const res = await fetch(`/api/videos/${videoId}/comments`, { cache: "no-store" });
    if (!res.ok) return;
    const data = (await res.json()) as { comments?: VideoComment[] };
    setCommentsByVideo((prev) => ({ ...prev, [videoId]: data.comments ?? [] }));
  }

  useEffect(() => {
    let ignore = false;
    async function loadAll() {
      const entries = await Promise.all(
        videos.map((v) => v._id).filter((id): id is string => Boolean(id)).map(async (videoId) => {
          const res = await fetch(`/api/videos/${videoId}/comments`, { cache: "no-store" });
          if (!res.ok) return [videoId, []] as const;
          const data = (await res.json()) as { comments?: VideoComment[] };
          return [videoId, data.comments ?? []] as const;
        }),
      );
      if (!ignore) setCommentsByVideo(Object.fromEntries(entries));
    }
    void loadAll();
    return () => { ignore = true; };
  }, [videos]);

  useEffect(() => {
    if (!selectedSlug) return;
    let ignore = false;
    async function load() {
      const res = await fetch(`/api/videos/public?contest=${selectedSlug}${selectedRoundId ? `&roundId=${selectedRoundId}` : ""}`, { cache: "no-store" });
      const data = (await res.json()) as { videos?: Video[] };
      if (!ignore && res.ok) setVideos(data.videos ?? []);
    }
    void load();
    return () => { ignore = true; };
  }, [selectedSlug, selectedRoundId]);

  async function vote(video: Video) {
    setMessage("");
    setAuthRequired("");
    const res = await fetch(`/api/contests/${selectedSlug}/vote`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ roundId: video.roundId, participantId: video.participantId }),
    });
    if (res.status === 401) { setAuthRequired("vote"); setMessage("Sign in to vote."); toast.error("Sign in to vote."); return; }
    const data = (await res.json()) as { error?: string };
    if (!res.ok) { const err = data.error ?? "Cannot vote."; setMessage(err); toast.error(err); return; }
    setMessage("Vote recorded. Leaderboard will update live.");
    toast.success("Vote recorded. Leaderboard will update live.");
  }

  async function comment(video: Video, body: string) {
    if (!video._id || !body.trim()) return;
    setMessage("");
    setAuthRequired("");
    const res = await fetch(`/api/videos/${video._id}/comments`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body }),
    });
    if (res.status === 401) { setAuthRequired("comment"); setMessage("Sign in to comment."); toast.error("Sign in to comment."); return; }
    const data = (await res.json()) as { error?: string };
    if (!res.ok) { setMessage(data.error ?? "Cannot comment."); toast.error(data.error ?? "Cannot comment."); return; }
    setMessage("Comment posted.");
    toast.success("Comment posted.");
    await loadComments(video._id);
  }

  async function copyShare(video: Video) {
    const origin = typeof window === "undefined" ? "" : window.location.origin;
    const url = `${origin}/videos?contest=${selectedSlug}&roundId=${video.roundId}&participantId=${video.participantId}`;
    await navigator.clipboard.writeText(url);
    setMessage("Vote link copied.");
    toast.success("Vote link copied.");
  }

  useEffect(() => {
    if (!activeVideoId) return;
    document.querySelectorAll<HTMLVideoElement>("[data-feed-video]").forEach((el) => {
      if (el.dataset.feedVideo !== activeVideoId) el.pause();
    });
  }, [activeVideoId]);

  const highlightedParticipant = query.participantId;

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">{viewerMode ? "Viewer voting" : "Vote & support"}</p>
        <h1>{viewerMode ? "Watch, vote, comment" : "Share & vote"}</h1>
        <p className="page-head-desc">One logged-in viewer gets one vote per contest round. Approved videos play in a social feed.</p>
      </div>

      <ActionBar label="Feed filters">
        <label>
          Contest
          <select value={selectedSlug} onChange={(e) => { setSelectedSlug(e.target.value); setSelectedRoundId(""); }}>
            {contests.map((c) => <option value={c.slug} key={c._id ?? c.slug}>{c.title}</option>)}
          </select>
        </label>
        <label>
          Round
          <select value={selectedRoundId} onChange={(e) => setSelectedRoundId(e.target.value)}>
            <option value="">All rounds</option>
            {rounds.map((r) => <option value={r._id} key={r._id ?? r.title}>{r.title}</option>)}
          </select>
        </label>
        <StatusPill value={selectedContest?.state ?? "select contest"} />
      </ActionBar>

      {message ? (
        <div className={`banner-message ${message.includes("failed") || message.includes("cannot") ? "banner-message-danger" : "banner-message-success"}`} style={{ marginBottom: 16 }}>
          {message}
          {authRequired ? (
            <a href="/login" className="btn-compact btn-compact-primary" style={{ marginLeft: 12 }}>
              Sign in
            </a>
          ) : null}
        </div>
      ) : null}

      <section className="action-card-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(360px, 1fr))" }}>
        {videos.length === 0 ? (
          <div style={{ gridColumn: "1 / -1" }}>
            <EmptyState title="No approved videos" description="Admin must approve submissions before viewers can vote." />
          </div>
        ) : null}
        {videos.map((video) => {
          const own = isOwnVideo(video);
          return (
          <article className={`card-elevated ${highlightedParticipant === video.participantId ? "card-accent-top" : ""}`} key={video._id ?? video.videoUrl} style={{ padding: 0, overflow: "hidden", borderRadius: 12, transition: "transform .15s,box-shadow .15s" }}>
            <div style={{ position: "relative", background: "#000", borderTopLeftRadius: 12, borderTopRightRadius: 12 }}>
              <video
                data-feed-video={video._id ?? video.videoUrl}
                src={toLocalUrl(video.videoUrl)}
                poster={video.thumbnailUrl ? toLocalUrl(video.thumbnailUrl) : undefined}
                controls
                playsInline
                preload="metadata"
                onPlay={() => setActiveVideoId(video._id ?? video.videoUrl)}
                style={{ width: "100%", display: "block", maxHeight: 300, objectFit: "contain", borderTopLeftRadius: 12, borderTopRightRadius: 12 }}
              />
            </div>
            <div style={{ padding: "14px 18px" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 10 }}>
                <StatusPill value={own ? "submitted" : "approved"} />
                <span style={{ fontSize: 13, fontWeight: 500, color: "var(--text-secondary)" }}>{own ? "Your entry" : "Participant entry"}</span>
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 10, flexWrap: "wrap" }}>
                {own ? null : (
                  <button className="btn-compact btn-compact-primary" type="button" onClick={() => void vote(video)}>
                    <HowToVoteOutlined style={{ fontSize: 14 }} /> Vote
                  </button>
                )}
                <a className="btn-compact" href={`/leaderboard?contestId=${video.contestId}&roundId=${video.roundId}`}>
                  Leaderboard
                </a>
                <button className="btn-compact" type="button" onClick={() => void copyShare(video)}>
                  <ContentCopyOutlined style={{ fontSize: 14 }} /> Share
                </button>
              </div>
              {own ? null : (
              <div style={{ borderTop: "1px solid var(--border)", paddingTop: 10 }}>
                {(commentsByVideo[video._id ?? ""] ?? []).slice(0, 3).map((c) => (
                  <p key={c._id ?? `${c.userId}-${c.createdAt}`} style={{ fontSize: 13, margin: "2px 0", color: "var(--text-secondary)" }}>
                    <strong style={{ color: "var(--text-primary)" }}>User</strong> {c.body}
                  </p>
                ))}
                <form
                  style={{ display: "flex", gap: 6, marginTop: 8 }}
                  onSubmit={(e) => {
                    e.preventDefault();
                    const form = e.currentTarget;
                    const f = new FormData(form);
                    const body = String(f.get("body") ?? "");
                    form.reset();
                    void comment(video, body);
                  }}
                >
                  <input className="input-field" name="body" maxLength={500} placeholder="Comment after signup" style={{ flex: 1, fontSize: 13 }} />
                  <button className="btn-compact" type="submit" disabled={!video._id}>Post</button>
                </form>
              </div>
              )}
            </div>
          </article>
          );
        })}
      </section>
    </main>
  );
}
