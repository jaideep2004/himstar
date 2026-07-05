import { getLeaderboard } from "@/domains/leaderboard/services/leaderboard-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(
  _request: Request,
  context: { params: Promise<{ contestId: string; roundId: string }> },
) {
  try {
    const { contestId, roundId } = await context.params;
    return jsonOk({ leaderboard: await getLeaderboard({ contestId, roundId }) });
  } catch (error) {
    return jsonError(error);
  }
}
