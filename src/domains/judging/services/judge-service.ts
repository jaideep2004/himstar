import { assertDomain } from "@/lib/errors";
import { findContestById } from "@/domains/contests/repositories/contest-repository";
import { calculateLeaderboardFromSources } from "@/domains/leaderboard/services/leaderboard-service";
import {
  findJudgeScore,
  insertJudgeScore,
} from "../repositories/judge-score-repository";
import type { JudgeScore } from "../types";

export function buildJudgeScore(
  input: Omit<JudgeScore, "_id" | "createdAt" | "totalScore">,
) {
  const totalScore =
    input.creativity + input.presentation + input.confidence + input.talent;
  assertDomain(totalScore <= 400, "Judge score exceeds maximum.");
  return {
    ...input,
    totalScore,
    createdAt: new Date(),
  };
}

export async function submitJudgeScore(input: Omit<JudgeScore, "_id" | "createdAt" | "totalScore">) {
  const contest = await findContestById(input.contestId);
  assertDomain(contest, "Contest not found.", 404);
  assertDomain(
    contest.judgeIds?.includes(input.judgeId),
    "Judge is not assigned to this contest.",
    403,
  );
  const existing = await findJudgeScore({
    judgeId: input.judgeId,
    contestId: input.contestId,
    roundId: input.roundId,
    participantId: input.participantId,
  });
  assertDomain(!existing, "Judge already scored this participant.", 409);
  const id = await insertJudgeScore(buildJudgeScore(input));
  await calculateLeaderboardFromSources({
    contestId: input.contestId,
    roundId: input.roundId,
  });
  return id;
}
