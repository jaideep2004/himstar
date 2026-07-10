import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { findContestById, findContestRoundById } from "@/domains/contests/repositories/contest-repository";
import { listLeaderboardSnapshots } from "@/domains/leaderboard/repositories/leaderboard-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { listVotingRoundStats } from "@/domains/voting/repositories/vote-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "contests.manage");
    const [roundStats, leaderboards] = await Promise.all([
      listVotingRoundStats(),
      listLeaderboardSnapshots(),
    ]);

    const enrichedStats = await Promise.all(roundStats.map(async (r) => {
      const [contest, round] = await Promise.all([
        findContestById(r.contestId).catch(() => null),
        findContestRoundById(r.roundId).catch(() => null),
      ]);
      return { ...r, contestTitle: contest?.title ?? null, roundTitle: round?.title ?? null };
    }));

    const enrichedLeaderboards = await Promise.all(leaderboards.map(async (l) => {
      const [contest, round] = await Promise.all([
        findContestById(l.contestId).catch(() => null),
        findContestRoundById(l.roundId).catch(() => null),
      ]);
      return { ...l, contestTitle: contest?.title ?? null, roundTitle: round?.title ?? null };
    }));

    return jsonOk({ roundStats: enrichedStats, leaderboards: enrichedLeaderboards });
  } catch (error) {
    return jsonError(error);
  }
}
