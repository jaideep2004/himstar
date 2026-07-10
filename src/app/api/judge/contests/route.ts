import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { findContestsByJudgeId } from "@/domains/contests/repositories/contest-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "judging.score");
    const contests = await findContestsByJudgeId(user.id);
    return jsonOk({ contests });
  } catch (error) {
    return jsonError(error);
  }
}
