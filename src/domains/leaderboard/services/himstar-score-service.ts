import { findContestRoundById } from "@/domains/contests/repositories/contest-repository";
import { findApprovedVideoForParticipant } from "@/domains/videos/repositories/video-repository";
import { assertDomain } from "@/lib/errors";
import { upsertHimstarScore } from "../repositories/himstar-score-repository";
import { calculateLeaderboardFromSources } from "./leaderboard-service";

export async function submitHimstarScore(input: {
  contestId: string;
  roundId: string;
  participantId: string;
  score: number;
  note?: string;
  updatedBy: string;
}) {
  const [round, approvedVideo] = await Promise.all([
    findContestRoundById(input.roundId),
    findApprovedVideoForParticipant({
      contestId: input.contestId,
      roundId: input.roundId,
      participantId: input.participantId,
    }),
  ]);
  assertDomain(round?.contestId === input.contestId, "Round not found for contest.", 404);
  assertDomain(approvedVideo, "Approved video required before Himstar score.", 409);

  const score = await upsertHimstarScore({
    contestId: input.contestId,
    roundId: input.roundId,
    participantId: input.participantId,
    score: input.score,
    note: input.note,
    updatedBy: input.updatedBy,
    updatedAt: new Date(),
  });
  await calculateLeaderboardFromSources({
    contestId: input.contestId,
    roundId: input.roundId,
  });
  return score;
}
