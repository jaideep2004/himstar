import { PutObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { writeAuditLog } from "@/lib/audit";
import { calculateLeaderboardFromSources } from "@/domains/leaderboard/services/leaderboard-service";
import { env } from "@/lib/env";
import { assertDomain } from "@/lib/errors";
import { getS3Client } from "@/lib/providers";
import { insertVideo, updateVideoModeration } from "../repositories/video-repository";
import { validateVideoUpload } from "./upload-policy";

export async function createVideoUploadUrl(input: {
  userId: string;
  contestId: string;
  roundId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  durationSeconds: number;
}) {
  validateVideoUpload({
    mimeType: input.mimeType,
    sizeBytes: input.sizeBytes,
    durationSeconds: input.durationSeconds,
    fileName: input.fileName,
  });
  assertDomain(env.AWS_S3_BUCKET, "AWS_S3_BUCKET missing.");
  const extension = input.fileName.split(".").pop()?.toLowerCase() ?? "mp4";
  const key = `videos/${input.contestId}/${input.roundId}/${input.userId}-${Date.now()}.${extension}`;
  const command = new PutObjectCommand({
    Bucket: env.AWS_S3_BUCKET,
    Key: key,
    ContentType: input.mimeType,
  });

  return {
    key,
    videoUrl: `https://${env.AWS_S3_BUCKET}.s3.${env.AWS_REGION}.amazonaws.com/${key}`,
    uploadUrl: await getSignedUrl(getS3Client(), command, { expiresIn: 60 * 5 }),
  };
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
