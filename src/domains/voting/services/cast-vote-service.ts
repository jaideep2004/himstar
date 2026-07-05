import { findContestBySlug } from "@/domains/contests/repositories/contest-repository";
import { calculateLeaderboardFromSources } from "@/domains/leaderboard/services/leaderboard-service";
import { findApprovedVideoForParticipant } from "@/domains/videos/repositories/video-repository";
import { assertDomain } from "@/lib/errors";
import { findVote, insertVote } from "../repositories/vote-repository";
import { assertCanVote } from "./vote-service";

export async function castVote(input: {
  contestSlug: string;
  roundId: string;
  participantId: string;
  userId: string;
  ipAddress?: string;
  deviceHash?: string;
}) {
  const contest = await findContestBySlug(input.contestSlug);
  assertDomain(contest?._id, "Contest not found.", 404);
  assertDomain(input.participantId !== input.userId, "You cannot vote for yourself.", 400);
  const approvedVideo = await findApprovedVideoForParticipant({
    contestId: contest._id.toString(),
    roundId: input.roundId,
    participantId: input.participantId,
  });
  const existing = await findVote({
    contestId: contest._id.toString(),
    roundId: input.roundId,
    userId: input.userId,
  });

  assertCanVote({
    contestRunning: contest.state === "running",
    videoApproved: Boolean(approvedVideo),
    hasExistingVote: Boolean(existing),
  });

  const id = await insertVote({
    contestId: contest._id.toString(),
    roundId: input.roundId,
    participantId: input.participantId,
    userId: input.userId,
    ipAddress: input.ipAddress,
    deviceHash: input.deviceHash,
    createdAt: new Date(),
  });
  await calculateLeaderboardFromSources({
    contestId: contest._id.toString(),
    roundId: input.roundId,
  });
  return id;
}
