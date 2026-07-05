import { getRedisClient } from "@/lib/providers";
import {
  findContestRoundById,
  listContestRounds,
} from "@/domains/contests/repositories/contest-repository";
import { listAverageJudgeScoresForRound } from "@/domains/judging/repositories/judge-score-repository";
import { listApprovedVideos } from "@/domains/videos/repositories/video-repository";
import { countVotesForRound } from "@/domains/voting/repositories/vote-repository";
import type { ScoreWeights } from "@/domains/contests/services/weights";
import { calculateFinalScore } from "./score-service";
import { listHimstarScoresForRound } from "../repositories/himstar-score-repository";
import {
  findLeaderboardSnapshot,
  saveLeaderboardSnapshot,
} from "../repositories/leaderboard-repository";
import type { LeaderboardRow } from "../types";

export async function calculateLeaderboard(input: {
  contestId: string;
  roundId: string;
  weights: ScoreWeights;
  judgeScores?: Record<string, number>;
  himstarScores?: Record<string, number>;
}) {
  const voteRows = await countVotesForRound(input.contestId, input.roundId);
  const previousSnapshot = await findLeaderboardSnapshot(input.contestId, input.roundId);
  const previousRanks = new Map(
    previousSnapshot?.rows.map((row) => [row.participantId, row.rank]) ?? [],
  );
  const voteByParticipant = new Map(voteRows.map((row) => [row.participantId, row.votes]));
  const participantIds = new Set([
    ...voteRows.map((row) => row.participantId),
    ...Object.keys(input.judgeScores ?? {}),
  ]);
  const maxVotes = Math.max(...voteRows.map((row) => row.votes), 1);
  const rows = [...participantIds]
    .map<LeaderboardRow>((participantId) => {
      const votes = voteByParticipant.get(participantId) ?? 0;
      const voteScore = (votes / maxVotes) * 100;
      const judgeScore = input.judgeScores?.[participantId] ?? 0;
      const himstarScore = input.himstarScores?.[participantId] ?? 0;
      return {
        participantId,
        votes,
        voteScore,
        judgeScore,
        himstarScore,
        totalScore: calculateFinalScore({
          voteScore,
          judgeScore,
          himstarScore,
          weights: input.weights,
        }),
        rank: 0,
      };
    })
    .sort((a, b) => b.totalScore - a.totalScore)
    .map((row, index) => ({
      ...row,
      rank: index + 1,
      previousRank: previousRanks.get(row.participantId),
    }));

  const snapshot = {
    contestId: input.contestId,
    roundId: input.roundId,
    rows,
    calculatedAt: new Date(),
  };
  await saveLeaderboardSnapshot(snapshot);

  try {
    await getRedisClient().set(
      `leaderboard:${input.contestId}:${input.roundId}`,
      JSON.stringify(snapshot),
      "EX",
      60,
    );
  } catch {
    // Redis optional. MongoDB snapshot remains source for fallback.
  }

  return snapshot;
}

export async function calculateLeaderboardFromSources(input: {
  contestId: string;
  roundId: string;
}) {
  const [round, judgeScores, himstarScores, approvedVideos] = await Promise.all([
    findContestRoundById(input.roundId),
    listAverageJudgeScoresForRound(input.contestId, input.roundId),
    listHimstarScoresForRound(input.contestId, input.roundId),
    listApprovedVideos(input),
  ]);

  const approvedParticipants = Object.fromEntries(
    approvedVideos.map((video) => [video.participantId, 0]),
  );

  return calculateLeaderboard({
    contestId: input.contestId,
    roundId: input.roundId,
    weights: {
      voteWeight: round?.voteWeight ?? 70,
      judgeWeight: round?.judgeWeight ?? 20,
      himstarVoteWeight: round?.himstarVoteWeight ?? 10,
    },
    judgeScores: { ...approvedParticipants, ...judgeScores },
    himstarScores,
  });
}

export async function getLeaderboard(input: { contestId: string; roundId: string }) {
  try {
    const cached = await getRedisClient().get(
      `leaderboard:${input.contestId}:${input.roundId}`,
    );
    if (cached) {
      return JSON.parse(cached) as Awaited<ReturnType<typeof findLeaderboardSnapshot>>;
    }
  } catch {
    // Redis optional.
  }

  return findLeaderboardSnapshot(input.contestId, input.roundId);
}

export async function getUserRank(input: { userId: string; contestIds: string[] }) {
  let bestRank: number | null = null;

  for (const contestId of input.contestIds) {
    const rounds = await listContestRounds(contestId);
    const completedRounds = rounds.filter((r) => r.state === "completed");
    if (!completedRounds.length) continue;

    const latestRound = completedRounds[completedRounds.length - 1];
    const snapshot = await findLeaderboardSnapshot(contestId, latestRound._id!.toString());
    if (!snapshot) continue;

    const userRow = snapshot.rows.find((r) => r.participantId === input.userId);
    if (userRow && (bestRank === null || userRow.rank < bestRank)) {
      bestRank = userRow.rank;
    }
  }

  return { rank: bestRank };
}
