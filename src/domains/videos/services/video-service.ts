import { writeAuditLog } from "@/lib/audit";
import { uploadBlob } from "@/lib/blob-storage";
import { calculateLeaderboardFromSources } from "@/domains/leaderboard/services/leaderboard-service";
import { assertDomain } from "@/lib/errors";
import { insertVideo, updateVideoModeration } from "../repositories/video-repository";
import { validateVideoUpload } from "./upload-policy";

export async function saveVideoFile(input: {
  userId: string;
  contestId: string;
  roundId: string;
  file: File;
  durationSeconds: number;
}) {
  validateVideoUpload({
    mimeType: input.file.type,
    sizeBytes: input.file.size,
    durationSeconds: input.durationSeconds,
    fileName: input.file.name,
  });

  const { url } = await uploadBlob(input.file, `videos/${input.userId}`);

  return { videoUrl: url };
}

export async function submitVideo(input: {
  contestId: string;
  roundId: string;
  participantId: string;
  videoUrl: string;
  thumbnailUrl?: string;
  durationSeconds: number;
}) {
  validateVideoUpload({
    mimeType: "video/mp4",
    sizeBytes: 1,
    durationSeconds: input.durationSeconds,
  });
  const now = new Date();
  return insertVideo({
    contestId: input.contestId,
    roundId: input.roundId,
    participantId: input.participantId,
    videoUrl: input.videoUrl,
    thumbnailUrl: input.thumbnailUrl,
    durationSeconds: input.durationSeconds,
    status: "pending",
    createdAt: now,
    updatedAt: now,
  });
}

export async function moderateVideo(input: {
  id: string;
  actorId: string;
  status: "approved" | "rejected" | "blocked";
  rejectionReason?: string;
}) {
  const video = await updateVideoModeration({
    id: input.id,
    status: input.status,
    approvedBy: input.actorId,
    rejectionReason: input.rejectionReason,
  });
  assertDomain(video, "Video not found.", 404);
  await writeAuditLog({
    actorId: input.actorId,
    action: "video.moderation",
    entityType: "video",
    entityId: input.id,
    after: { status: input.status, rejectionReason: input.rejectionReason },
  });
  if (input.status === "approved") {
    await calculateLeaderboardFromSources({
      contestId: video.contestId,
      roundId: video.roundId,
    });
  }
  return video;
}

export function isVideoPublic(input: { status: string; contestState: string }) {
  return input.status === "approved" && input.contestState === "running";
}
