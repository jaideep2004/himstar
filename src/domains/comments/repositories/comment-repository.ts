import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import type { VideoComment } from "../types";

export async function insertVideoComment(comment: Omit<VideoComment, "_id">) {
  const db = await getDb();
  const result = await db.collection<VideoComment>("video_comments").insertOne(comment);
  return result.insertedId.toString();
}

export async function listVisibleVideoComments(videoId: string, limit = 50) {
  const db = await getDb();
  return db
    .collection<VideoComment>("video_comments")
    .find({ videoId, status: "visible" })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();
}

export async function updateVideoCommentStatus(input: {
  id: string;
  status: VideoComment["status"];
}) {
  const db = await getDb();
  return db.collection<VideoComment>("video_comments").findOneAndUpdate(
    { _id: new ObjectId(input.id) },
    { $set: { status: input.status, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}
