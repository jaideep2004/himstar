import { getDb } from "@/lib/db";
import type { ContestParticipant } from "../types";

export async function findEnrollment(input: { contestId: string; userId: string }) {
  const db = await getDb();
  return db.collection<ContestParticipant>("contest_participants").findOne(input);
}

export async function insertEnrollment(enrollment: ContestParticipant) {
  const db = await getDb();
  const result = await db
    .collection<ContestParticipant>("contest_participants")
    .insertOne(enrollment);
  return result.insertedId.toString();
}

export async function listContestEnrollments(contestId: string) {
  const db = await getDb();
  return db
    .collection<ContestParticipant>("contest_participants")
    .find({ contestId })
    .sort({ joinedAt: -1 })
    .limit(200)
    .toArray();
}

export async function listUserEnrollments(userId: string) {
  const db = await getDb();
  return db
    .collection<ContestParticipant>("contest_participants")
    .find({ userId })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
}

