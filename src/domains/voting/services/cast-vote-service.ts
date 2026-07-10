import { findContestBySlug } from "@/domains/contests/repositories/contest-repository";
import { calculateLeaderboardFromSources } from "@/domains/leaderboard/services/leaderboard-service";
import { findApprovedVideoForParticipant } from "@/domains/videos/repositories/video-repository";
import { findUserById } from "@/domains/users/repositories/user-repository";
import { sendEmail } from "@/lib/email";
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
  void sendVoteNotifications({
    voterId: input.userId,
    participantId: input.participantId,
    contestTitle: contest.title,
  });
  return id;
}

async function sendVoteNotifications({ voterId, participantId, contestTitle }: { voterId: string; participantId: string; contestTitle: string }) {
  try {
    const [voter, participant] = await Promise.all([
      findUserById(voterId),
      findUserById(participantId),
    ]);
    if (voter?.email) {
      void sendEmail({
        to: voter.email,
        subject: "Vote received — Thank you!",
        html: `<h2>Your vote has been recorded for "${contestTitle}".</h2><p>The leaderboard updates live. Keep supporting your favorite talents!</p>`,
        text: `Your vote has been recorded for "${contestTitle}". The leaderboard updates live.`,
      });
    }
    if (participant?.email) {
      void sendEmail({
        to: participant.email,
        subject: "You received a new vote!",
        html: `<h2>Someone voted for you in "${contestTitle}"!</h2><p>Check the leaderboard to see your updated rank. Keep sharing your entry to get more votes.</p>`,
        text: `Someone voted for you in "${contestTitle}"! Check the leaderboard to see your updated rank.`,
      });
    }
  } catch { /* email failures are non-critical */ }
}
