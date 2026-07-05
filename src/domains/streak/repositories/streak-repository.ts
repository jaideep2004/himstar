import { getDb } from "@/lib/db";
import type { StreakRecord } from "../types";

export async function insertStreakRecord(record: StreakRecord) {
  const db = await getDb();
  const result = await db.collection<StreakRecord>("streak_records").insertOne(record);
  return result.insertedId.toString();
}

export async function findStreakRecord(userId: string, date: string) {
  const db = await getDb();
  return db.collection<StreakRecord>("streak_records").findOne({ userId, date });
}

export async function listRecentStreakRecords(userId: string, limit = 30) {
  const db = await getDb();
  return db
    .collection<StreakRecord>("streak_records")
    .find({ userId })
    .sort({ date: -1 })
    .limit(limit)
    .toArray();
}
