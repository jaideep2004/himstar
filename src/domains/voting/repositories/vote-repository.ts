import { getDb } from "@/lib/db";
import { DomainError } from "@/lib/errors";
import type { Vote } from "../types";

export async function findVote(input: {
  contestId: string;
  roundId: string;
  userId: string;
}) {
  const db = await getDb();
  return db.collection<Vote>("votes").findOne(input);
}

export async function insertVote(vote: Vote) {
  const db = await getDb();
  await db.collection<Vote>("votes").createIndex({ contestId: 1, roundId: 1, userId: 1 }, { unique: true });
  try {
    const result = await db.collection<Vote>("votes").insertOne(vote);
    return result.insertedId.toString();
  } catch (error) {
    if (error && typeof error === "object" && "code" in error && error.code === 11000) {
      throw new DomainError("You already voted in this round.", 409);
    }
    throw error;
  }
}

export async function countVotesForRound(contestId: string, roundId: string) {
  const db = await getDb();
  const rows = await db
    .collection<Vote>("votes")
    .aggregate<{ participantId: string; votes: number }>([
      { $match: { contestId, roundId } },
      { $group: { _id: "$participantId", votes: { $sum: 1 } } },
      { $project: { _id: 0, participantId: "$_id", votes: 1 } },
    ])
    .toArray();
  return rows;
}

export async function listVotingRoundStats(limit = 100) {
  const db = await getDb();
  return db
    .collection<Vote>("votes")
    .aggregate<{
      contestId: string;
      roundId: string;
      votes: number;
      uniqueVoters: number;
      participants: number;
      lastVoteAt: Date;
    }>([
      {
        $group: {
          _id: { contestId: "$contestId", roundId: "$roundId" },
          votes: { $sum: 1 },
          voters: { $addToSet: "$userId" },
          participants: { $addToSet: "$participantId" },
          lastVoteAt: { $max: "$createdAt" },
        },
      },
      {
        $project: {
          _id: 0,
          contestId: "$_id.contestId",
          roundId: "$_id.roundId",
          votes: 1,
          uniqueVoters: { $size: "$voters" },
          participants: { $size: "$participants" },
          lastVoteAt: 1,
        },
      },
      { $sort: { lastVoteAt: -1 } },
      { $limit: limit },
    ])
    .toArray();
}
