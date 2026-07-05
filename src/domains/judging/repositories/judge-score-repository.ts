import { getDb } from "@/lib/db";
import type { JudgeScore } from "../types";

export async function findJudgeScore(input: {
  judgeId: string;
  contestId: string;
  roundId: string;
  participantId: string;
}) {
  const db = await getDb();
  return db.collection<JudgeScore>("judge_scores").findOne(input);
}

export async function insertJudgeScore(score: JudgeScore) {
  const db = await getDb();
  const result = await db.collection<JudgeScore>("judge_scores").insertOne(score);
  return result.insertedId.toString();
}

export async function listJudgeScoresForRound(contestId: string, roundId: string) {
  const db = await getDb();
  return db
    .collection<JudgeScore>("judge_scores")
    .find({ contestId, roundId })
    .sort({ totalScore: -1 })
    .limit(500)
    .toArray();
}

export async function listAverageJudgeScoresForRound(contestId: string, roundId: string) {
  const db = await getDb();
  const rows = await db
    .collection<JudgeScore>("judge_scores")
    .aggregate<{ participantId: string; judgeScore: number }>([
      { $match: { contestId, roundId } },
      {
        $group: {
          _id: "$participantId",
          averageTotal: { $avg: "$totalScore" },
        },
      },
      {
        $project: {
          _id: 0,
          participantId: "$_id",
          judgeScore: { $multiply: [{ $divide: ["$averageTotal", 400] }, 100] },
        },
      },
    ])
    .toArray();
  return Object.fromEntries(rows.map((row) => [row.participantId, row.judgeScore]));
}
