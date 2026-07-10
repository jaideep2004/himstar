import { ObjectId, type Filter } from "mongodb";
import { getDb } from "@/lib/db";
import { notDeletedFilter } from "@/lib/soft-delete";
import type { Contest, ContestRound } from "../types";

export async function listContests() {
  const db = await getDb();
  return db
    .collection<Contest>("contests")
    .find({ ...notDeletedFilter })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
}

export async function findContestBySlug(slug: string) {
  const db = await getDb();
  return db.collection<Contest>("contests").findOne({ slug, ...notDeletedFilter });
}

export async function findContestsByJudgeId(judgeId: string) {
  const db = await getDb();
  return db
    .collection<Contest>("contests")
    .find({ judgeIds: judgeId, ...notDeletedFilter })
    .sort({ createdAt: -1 })
    .limit(100)
    .toArray();
}

export async function findContestById(id: string) {
  const db = await getDb();
  return db.collection<Contest>("contests").findOne({
    _id: new ObjectId(id),
    ...notDeletedFilter,
  });
}

export async function insertContest(contest: Omit<Contest, "_id">) {
  const db = await getDb();
  const result = await db.collection<Contest>("contests").insertOne(contest);
  return result.insertedId.toString();
}

export async function updateContest(id: string, patch: Partial<Contest>) {
  const db = await getDb();
  return db.collection<Contest>("contests").findOneAndUpdate(
    { _id: new ObjectId(id), ...notDeletedFilter },
    { $set: { ...patch, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}

export async function softDeleteContestRound(id: string) {
  const db = await getDb();
  return db.collection<ContestRound>("contest_rounds").findOneAndUpdate(
    { _id: new ObjectId(id), ...notDeletedFilter },
    { $set: { deletedAt: new Date(), updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}

export async function deleteContest(id: string) {
  const db = await getDb();
  return db.collection<Contest>("contests").findOneAndDelete({
    _id: new ObjectId(id),
    ...notDeletedFilter,
  });
}

export async function updateContestState(id: string, state: Contest["state"]) {
  const db = await getDb();
  return db.collection<Contest>("contests").findOneAndUpdate(
    { _id: new ObjectId(id), ...notDeletedFilter } as Filter<Contest>,
    { $set: { state, updatedAt: new Date() } },
    { returnDocument: "after" },
  );
}

export async function listContestRounds(contestId: string) {
  const db = await getDb();
  return db
    .collection<ContestRound>("contest_rounds")
    .find({ contestId, ...notDeletedFilter })
    .sort({ roundNumber: 1 })
    .toArray();
}

export async function findContestRoundById(id: string) {
  const db = await getDb();
  return db.collection<ContestRound>("contest_rounds").findOne({
    _id: new ObjectId(id),
    ...notDeletedFilter,
  });
}

export async function insertContestRound(round: Omit<ContestRound, "_id">) {
  const db = await getDb();
  const result = await db.collection<ContestRound>("contest_rounds").insertOne(round);
  return result.insertedId.toString();
}

export async function updateContestRound(id: string, patch: Partial<ContestRound>) {
  const db = await getDb();
  return db.collection<ContestRound>("contest_rounds").findOneAndUpdate(
    { _id: new ObjectId(id), ...notDeletedFilter },
    { $set: patch },
    { returnDocument: "after" },
  );
}
