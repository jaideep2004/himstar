import { findVideoById } from "@/domains/videos/repositories/video-repository";
import { assertDomain } from "@/lib/errors";
import {
  insertVideoComment,
  listVisibleVideoComments,
} from "../repositories/comment-repository";

export async function listVideoComments(videoId: string) {
  return listVisibleVideoComments(videoId);
}

export async function createVideoComment(input: {
  videoId: string;
  userId: string;
  body: string;
}) {
  const video = await findVideoById(input.videoId);
  assertDomain(video, "Video not found.", 404);
  assertDomain(video.status === "approved", "Comments open after video approval.", 409);

  const now = new Date();
  return insertVideoComment({
    videoId: input.videoId,
    contestId: video.contestId,
    roundId: video.roundId,
    participantId: video.participantId,
    userId: input.userId,
    body: input.body,
    status: "visible",
    createdAt: now,
    updatedAt: now,
  });
}
