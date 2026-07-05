import { ObjectId } from "mongodb";
import { getDb } from "@/lib/db";
import type { Announcement, AnnouncementAudience } from "../types";

export async function insertAnnouncement(announcement: Omit<Announcement, "_id">) {
  const db = await getDb();
  const result = await db.collection<Announcement>("announcements").insertOne(announcement);
  return result.insertedId.toString();
}

export async function listAnnouncements(limit = 100) {
  const db = await getDb();
  return db.collection<Announcement>("announcements").find({}).sort({ updatedAt: -1 }).limit(limit).toArray();
}

export async function listPublishedAnnouncements(audience: AnnouncementAudience) {
  const db = await getDb();
  const now = new Date();
  return db
    .collection<Announcement>("announcements")
    .find({
      status: "published",
      audience: { $in: ["all", audience] },
      $or: [{ publishAt: { $exists: false } }, { publishAt: { $lte: now } }],
    })
    .sort({ publishAt: -1, updatedAt: -1 })
    .limit(50)
    .toArray();
}

export async function updateAnnouncementStatus(id: string, status: Announcement["status"]) {
  const db = await getDb();
  return db.collection<Announcement>("announcements").findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: { status, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}
