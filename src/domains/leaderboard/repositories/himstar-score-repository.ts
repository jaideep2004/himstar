import { getDb } from "@/lib/db";

export type HimstarScore = {
  contestId: string;
  roundId: string;
  participantId: string;
  score: number;
  note?: string;
  updatedBy: string;
  updatedAt: Date;
};

export async function upsertHimstarScore(score: HimstarScore) {
  const db = await getDb();
  await db.collection<HimstarScore>("himstar_scores").createIndex(
    { contestId: 1, roundId: 1, participantId: 1 },
    { unique: true },
  );
  await db.collection<HimstarScore>("himstar_scores").updateOne(
    {
      contestId: score.contestId,
      roundId: score.roundId,
      participantId: score.participantId,
    },
    { $set: score },
    { upsert: true },
  );
  return score;
}

export async function listHimstarScoresForRound(contestId: string, roundId: string) {
  const db = await getDb();
  const rows = await db
    .collection<HimstarScore>("himstar_scores")
    .find({ contestId, roundId })
    .toArray();
  return Object.fromEntries(rows.map((row) => [row.participantId, row.score]));
}
