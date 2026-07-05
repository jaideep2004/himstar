import type { ObjectId } from "mongodb";

export type VideoCommentStatus = "visible" | "hidden" | "blocked";

export type VideoComment = {
  _id?: ObjectId;
  videoId: string;
  contestId: string;
  roundId: string;
  participantId: string;
  userId: string;
  body: string;
  status: VideoCommentStatus;
  createdAt: Date;
  updatedAt: Date;
};
