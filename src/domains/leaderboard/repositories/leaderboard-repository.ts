import { getDb } from "@/lib/db";
import type { LeaderboardSnapshot } from "../types";

export async function saveLeaderboardSnapshot(snapshot: LeaderboardSnapshot) {
  const db = await getDb();
  await db.collection<LeaderboardSnapshot>("leaderboards").updateOne(
    { contestId: snapshot.contestId, roundId: snapshot.roundId },
    { $set: snapshot },
    { upsert: true },
  );
}

export async function findLeaderboardSnapshot(contestId: string, roundId: string) {
  const db = await getDb();
  return db
    .collection<LeaderboardSnapshot>("leaderboards")
    .findOne({ contestId, roundId });
}

export async function listLeaderboardSnapshots(limit = 100) {
  const db = await getDb();
  return db
    .collection<LeaderboardSnapshot>("leaderboards")
    .find({})
    .sort({ calculatedAt: -1 })
    .limit(limit)
    .toArray();
}
