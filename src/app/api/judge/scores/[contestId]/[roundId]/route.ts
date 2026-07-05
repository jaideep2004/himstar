import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listJudgeScoresForRound } from "@/domains/judging/repositories/judge-score-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(
  _request: Request,
  context: { params: Promise<{ contestId: string; roundId: string }> },
) {
  try {
    await requirePermission(await getCurrentUser(), "judging.score");
    const { contestId, roundId } = await context.params;
    return jsonOk({ scores: await listJudgeScoresForRound(contestId, roundId) });
  } catch (error) {
    return jsonError(error);
  }
}
