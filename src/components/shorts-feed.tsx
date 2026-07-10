"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import ArrowBack from "@mui/icons-material/ArrowBack";
import ArrowForward from "@mui/icons-material/ArrowForward";
import ChatBubbleOutlined from "@mui/icons-material/ChatBubbleOutlined";
import ContentCopy from "@mui/icons-material/ContentCopy";
import Favorite from "@mui/icons-material/Favorite";
import FavoriteBorder from "@mui/icons-material/FavoriteBorder";
import LeaderboardOutlined from "@mui/icons-material/LeaderboardOutlined";
import VolumeUp from "@mui/icons-material/VolumeUp";
import VolumeOff from "@mui/icons-material/VolumeOff";
import { toast } from "sonner";
import { PublicHeader } from "@/components/public-header";
import { EmptyState } from "@/components/ui/workspace";
import { toLocalUrl } from "@/lib/urls";

type Video = {
  _id?: string;
  contestId: string;
  roundId: string;
  participantId: string;
  videoUrl: string;
  thumbnailUrl?: string;
  status: string;
  participantName?: string | null;
  contestTitle?: string | null;
  contestSlug?: string | null;
  roundTitle?: string | null;
};

type Comment = { _id?: string; videoId: string; userId: string; body: string; createdAt?: string };

const NAV_DELAY = 600;

export function ShortsFeed() {
  const [videos, setVideos] = useState<Video[]>([]);
  const [commentsByVideo, setCommentsByVideo] = useState<Record<string, Comment[]>>({});
  const [current, setCurrent] = useState(0);
  const [muted, setMuted] = useState(true);
  const [showComments, setShowComments] = useState("");
  const [commentText, setCommentText] = useState("");
  const [message, setMessage] = useState("");
  const [currentUserId, setCurrentUserId] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const touchStart = useRef(0);
  const lastNav = useRef(0);
  const router = useRouter();

  useEffect(() => {
    let ignore = false;
    async function load() {
      const res = await fetch("/api/videos/public", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { videos?: Video[] };
        if (!ignore) setVideos(data.videos ?? []);
      }
    }
    async function loadUser() {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as { user?: { id: string } | null };
        if (!ignore && data.user) setCurrentUserId(data.user.id);
      }
    }
    void load();
    void loadUser();
    return () => { ignore = true; };
  }, []);

  const goTo = useCallback((index: number) => {
    const now = Date.now();
    if (now - lastNav.current < NAV_DELAY) return;
    lastNav.current = now;
    setCurrent(Math.max(0, Math.min(index, videos.length - 1)));
    setShowComments("");
    setCommentText("");
  }, [videos.length]);

  const video = videos[current];
  const comments = commentsByVideo[video?._id ?? ""] ?? [];

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    function onWheel(e: WheelEvent) {
      if (Math.abs(e.deltaY) > 20) {
        e.preventDefault();
        goTo(current + (e.deltaY > 0 ? 1 : -1));
      }
    }
    el.addEventListener("wheel", onWheel, { passive: false });
    return () => el.removeEventListener("wheel", onWheel);
  }, [current, goTo]);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (showComments) {
        if (e.key === "Escape") setShowComments("");
        return;
      }
      if (e.key === "ArrowDown" || e.key === "ArrowRight") goTo(current + 1);
      if (e.key === "ArrowUp" || e.key === "ArrowLeft") goTo(current - 1);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, goTo, showComments]);

  useEffect(() => {
    if (!videos[current]?._id) return;
    let ignore = false;
    async function load() {
      const res = await fetch(`/api/videos/${videos[current]._id}/comments`, { cache: "no-store" });
      if (!res.ok) return;
      const data = (await res.json()) as { comments?: Comment[] };
      if (!ignore) setCommentsByVideo((prev) => ({ ...prev, [videos[current]._id!]: data.comments ?? [] }));
    }
    void load();
    return () => { ignore = true; };
  }, [current, videos]);

  async function handleVote() {
    if (!video) return;
    setMessage("");
    const contestSlug = video.contestSlug;
    if (!contestSlug) { setMessage("Cannot vote: unknown contest."); return; }
    const res = await fetch(`/api/contests/${contestSlug}/vote`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ roundId: video.roundId, participantId: video.participantId }),
    });
    if (res.status === 401) { router.push("/login"); return; }
    const data = (await res.json()) as { error?: string };
    if (!res.ok) { setMessage(data.error ?? "Cannot vote."); toast.error(data.error ?? "Cannot vote."); return; }
    setMessage("Vote recorded!");
    toast.success("Vote recorded! Leaderboard updated live.");
  }

  async function handleComment() {
    if (!video?._id || !commentText.trim()) return;
    setMessage("");
    const res = await fetch(`/api/videos/${video._id}/comments`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body: commentText }),
    });
    if (res.status === 401) { router.push("/login"); return; }
    const data = (await res.json()) as { error?: string };
    if (!res.ok) { setMessage(data.error ?? "Cannot comment."); toast.error(data.error ?? "Cannot comment."); return; }
    setCommentText("");
    toast.success("Comment posted.");
    const r = await fetch(`/api/videos/${video._id}/comments`, { cache: "no-store" });
    if (r.ok) {
      const d = (await r.json()) as { comments?: Comment[] };
      setCommentsByVideo((prev) => ({ ...prev, [video._id!]: d.comments ?? [] }));
    }
  }

  async function handleShare() {
    if (!video) return;
    const origin = typeof window === "undefined" ? "" : window.location.origin;
    await navigator.clipboard.writeText(origin + "/videos");
    setMessage("Link copied!");
    toast.success("Link copied!");
  }

  if (videos.length === 0) {
    return (
      <main style={{ minHeight: "100dvh", display: "flex", flexDirection: "column", background: "var(--bg-app)" }}>
        <PublicHeader />
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
          <EmptyState title="No videos yet" description="Approved videos will appear here once submitted." />
        </div>
      </main>
    );
  }

  const isOwn = Boolean(currentUserId && video?.participantId === currentUserId);

  return (
    <main style={{ height: "100dvh", overflow: "hidden", position: "relative", background: "#000" }}>
      <PublicHeader />

      {/* progress dots */}
      <div style={{ position: "fixed", top: 60, left: "50%", transform: "translateX(-50%)", display: "flex", gap: 5, zIndex: 50 }}>
        {videos.map((_, i) => (
          <button key={i} onClick={() => goTo(i)} style={{
            width: i === current ? 24 : 8, height: 8, borderRadius: 4, border: "none", cursor: "pointer",
            background: i === current ? "#fff" : "rgba(255,255,255,.35)", transition: "all .3s",
          }} aria-label={`Video ${i + 1}`} />
        ))}
      </div>

      {/* video container */}
      <div ref={containerRef} style={{ height: "100%", position: "relative", overflow: "hidden", touchAction: "none" }}
        onTouchStart={(e) => { touchStart.current = e.touches[0].clientY; }}
        onTouchEnd={(e) => {
          const dy = e.changedTouches[0].clientY - touchStart.current;
          if (Math.abs(dy) > 50) goTo(current + (dy < 0 ? 1 : -1));
        }}
      >
        {videos.map((v, i) => {
          const offset = (i - current) * 100;
          return (
            <div key={v._id ?? i} style={{
              position: "absolute", inset: 0, transition: "transform .4s cubic-bezier(.4,0,.2,1)",
              transform: `translateY(${offset}%)`, display: "flex", alignItems: "center", justifyContent: "center",
              background: "#000",
            }}>
              <video
                src={toLocalUrl(v.videoUrl)}
                poster={v.thumbnailUrl ? toLocalUrl(v.thumbnailUrl) : undefined}
                autoPlay={i === current}
                loop
                muted={muted}
                playsInline
                preload={i === current ? "auto" : "none"}
                style={{ width: "100%", height: "100%", objectFit: "contain", maxWidth: "100%", maxHeight: "100%" }}
                onPlay={(e) => {
                  if (i !== current) (e.target as HTMLVideoElement).pause();
                }}
              />
            </div>
          );
        })}
      </div>

      {/* gradient overlay */}
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, height: "40%",
        background: "linear-gradient(transparent, rgba(0,0,0,.7))", pointerEvents: "none", zIndex: 5,
      }} />

      {/* bottom info */}
      <div style={{ position: "fixed", bottom: 20, left: 16, right: 90, zIndex: 10 }}>
        <p style={{ margin: 0, fontSize: 16, fontWeight: 600, color: "#fff", textShadow: "0 1px 4px rgba(0,0,0,.5)" }}>
          {video?.participantName ?? "Participant"}
        </p>
        <p style={{ margin: "2px 0 0", fontSize: 13, color: "rgba(255,255,255,.75)" }}>
          {video?.contestTitle ?? "Contest"} &middot; {video?.roundTitle ?? "Round"}
        </p>
        {message ? (
          <p style={{ margin: "8px 0 0", fontSize: 13, color: "#4ade80", textShadow: "0 1px 4px rgba(0,0,0,.5)", background: "rgba(0,0,0,.4)", display: "inline-block", padding: "4px 12px", borderRadius: 20 }}>
            {message}
          </p>
        ) : null}
      </div>

      {/* action buttons */}
      <div style={{ position: "fixed", right: 10, bottom: 100, display: "flex", flexDirection: "column", gap: 6, zIndex: 10, alignItems: "center" }}>
        <button onClick={() => void handleVote()} disabled={isOwn} title={isOwn ? "Cannot vote for yourself" : "Vote"} style={actionBtn}>
          {message === "Vote recorded!" ? <Favorite style={{ color: "#ef4444" }} /> : <FavoriteBorder />}
        </button>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.6)" }}>Vote</span>

        <button onClick={() => { setShowComments(showComments === video?._id ? "" : (video?._id ?? "")); }} style={actionBtn} title="Comments">
          <ChatBubbleOutlined />
        </button>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.6)" }}>{comments.length || ""}</span>

        <button onClick={() => void handleShare()} style={actionBtn} title="Share">
          <ContentCopy />
        </button>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.6)" }}>Share</span>

        <a href={`/leaderboard?contestId=${video?.contestId}&roundId=${video?.roundId}`} style={actionBtn} title="Leaderboard" target="_blank" rel="noreferrer">
          <LeaderboardOutlined />
        </a>
        <span style={{ fontSize: 11, color: "rgba(255,255,255,.6)" }}>Rank</span>

        <button onClick={() => setMuted((v) => !v)} style={actionBtn} title={muted ? "Unmute" : "Mute"}>
          {muted ? <VolumeOff /> : <VolumeUp />}
        </button>
      </div>

      {/* side nav arrows */}
      {current > 0 ? (
        <button onClick={() => goTo(current - 1)} style={{
          ...navArrow, top: "50%", left: 8, transform: "translateY(-50%)",
        }} aria-label="Previous"><ArrowBack /></button>
      ) : null}
      {current < videos.length - 1 ? (
        <button onClick={() => goTo(current + 1)} style={{
          ...navArrow, top: "50%", right: 70, transform: "translateY(-50%)",
        }} aria-label="Next"><ArrowForward /></button>
      ) : null}

      {/* comments panel */}
      {showComments && video ? (
        <div style={{
          position: "fixed", inset: 0, zIndex: 60, display: "flex", flexDirection: "column",
          background: "rgba(0,0,0,.6)", backdropFilter: "blur(4px)",
        }}>
          <div style={{ flex: 1 }} onClick={() => setShowComments("")} />
          <div style={{
            background: "var(--card-bg)", borderRadius: "16px 16px 0 0", padding: "20px 16px 24px",
            maxHeight: "60vh", display: "flex", flexDirection: "column", borderTop: "1px solid var(--glass-border)",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
              <strong style={{ fontSize: 16 }}>Comments ({comments.length})</strong>
              <button className="btn-compact" onClick={() => setShowComments("")}>Close</button>
            </div>
            <div style={{ flex: 1, overflow: "auto", marginBottom: 12, display: "flex", flexDirection: "column", gap: 8 }}>
              {comments.length === 0 ? (
                <p style={{ color: "var(--text-secondary)", fontSize: 13, textAlign: "center", padding: 20 }}>No comments yet. Be the first!</p>
              ) : (
                comments.map((c) => (
                  <div key={c._id ?? `${c.userId}-${c.createdAt}`} style={{ padding: "8px 0", borderBottom: "1px solid var(--glass-border)" }}>
                    <strong style={{ fontSize: 13 }}>User</strong>
                    <p style={{ margin: "2px 0 0", fontSize: 13, color: "var(--text-secondary)" }}>{c.body}</p>
                  </div>
                ))
              )}
            </div>
            <form onSubmit={(e) => { e.preventDefault(); void handleComment(); }} style={{ display: "flex", gap: 8 }}>
              <input
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder={currentUserId ? "Write a comment..." : "Sign in to comment"}
                maxLength={500}
                style={{ flex: 1, padding: "10px 14px", borderRadius: 24, border: "1px solid var(--glass-border)", background: "var(--input-bg)", color: "var(--text-primary)", fontSize: 14, outline: "none" }}
                disabled={!currentUserId}
              />
              <button type="submit" disabled={!commentText.trim() || !currentUserId} className="btn-compact btn-compact-primary" style={{ borderRadius: 24, padding: "8px 18px", whiteSpace: "nowrap" }}>
                Post
              </button>
            </form>
          </div>
        </div>
      ) : null}
    </main>
  );
}

const actionBtn: React.CSSProperties = {
  display: "flex", alignItems: "center", justifyContent: "center",
  width: 44, height: 44, borderRadius: "50%", border: "none",
  background: "rgba(255,255,255,.12)", backdropFilter: "blur(4px)",
  color: "#fff", cursor: "pointer", transition: "background .15s",
  fontSize: 20, textDecoration: "none",
};

const navArrow: React.CSSProperties = {
  position: "fixed", zIndex: 20, width: 40, height: 40, borderRadius: "50%",
  border: "none", background: "rgba(255,255,255,.15)", color: "#fff",
  cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center",
  backdropFilter: "blur(4px)",
};
