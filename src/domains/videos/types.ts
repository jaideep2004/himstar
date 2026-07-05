import type { ObjectId } from "mongodb";
import type { SoftDeleteFields } from "@/lib/soft-delete";

export type VideoStatus = "pending" | "approved" | "rejected" | "blocked";

export type ContestVideo = SoftDeleteFields & {
  _id?: ObjectId;
  contestId: string;
  roundId: string;
  participantId: string;
  videoUrl: string;
  thumbnailUrl?: string;
  durationSeconds: number;
  status: VideoStatus;
  approvedBy?: string;
  reviewedAt?: Date;
  rejectionReason?: string;
  createdAt: Date;
  updatedAt: Date;
};
