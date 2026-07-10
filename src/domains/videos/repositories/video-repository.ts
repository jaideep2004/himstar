import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import { notDeletedFilter } from "@/lib/soft-delete";
import type { ContestVideo, VideoStatus } from "../types";

export async function insertVideo(video: Omit<ContestVideo, "_id">) {
  const db = await getDb();
  const result = await db.collection<ContestVideo>("videos").insertOne(video); 
  return result.insertedId.toString();
}

export async function listVideosByStatus(status?: VideoStatus) {
  const db = await getDb();
  return db
    .collection<ContestVideo>("videos")
    .find({ ...(status ? { status } : {}), ...notDeletedFilter })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
}

export async function listPendingVideos() {
  return listVideosByStatus("pending");
}

export async function listUserVideos(participantId: string) {
  const db = await getDb();
  return db
    .collection<ContestVideo>("videos")
    .find({ participantId, ...notDeletedFilter })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
}

export async function findVideoById(id: string) {
  const db = await getDb();
  return db.collection<ContestVideo>("videos").findOne({
    _id: new ObjectId(id),
    ...notDeletedFilter,
  });
}

export async function findApprovedVideoForParticipant(input: {
  contestId: string;
  roundId: string;
  participantId: string;
}) {
  const db = await getDb();
  return db.collection<ContestVideo>("videos").findOne({
    contestId: input.contestId,
    roundId: input.roundId,
    participantId: input.participantId,
    status: "approved",
    ...notDeletedFilter,
  });
}

export async function listApprovedVideos(input?: { contestId?: string; roundId?: string }) {
  const db = await getDb();
  return db
    .collection<ContestVideo>("videos")
    .find({
      status: "approved",
      ...(input?.contestId ? { contestId: input.contestId } : {}),
      ...(input?.roundId ? { roundId: input.roundId } : {}),
      ...notDeletedFilter,
    })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
}

export async function updateVideoModeration(input: {
  id: string;
  status: VideoStatus;
  approvedBy: string;
  rejectionReason?: string;
}) {
  const db = await getDb();
  return db.collection<ContestVideo>("videos").findOneAndUpdate(
    { _id: new ObjectId(input.id), ...notDeletedFilter },
    {
      $set: {
        status: input.status,
        approvedBy: input.approvedBy,
        rejectionReason: input.rejectionReason,
        reviewedAt: new Date(),
        updatedAt: new Date(),
      },
    },
    { returnDocument: "after" },
  );
}
