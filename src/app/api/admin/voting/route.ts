import { getCurrentUser } from "@/domains/auth/services/session-cookie";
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
    return jsonOk({ roundStats, leaderboards });
  } catch (error) {
    return jsonError(error);
  }
}
