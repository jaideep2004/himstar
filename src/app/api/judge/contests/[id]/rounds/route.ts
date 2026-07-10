import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listContestRounds } from "@/domains/contests/repositories/contest-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requirePermission(await getCurrentUser(), "judging.score");
    const { id } = await context.params;
    const rounds = await listContestRounds(id);
    return jsonOk({ rounds });
  } catch (error) {
    return jsonError(error);
  }
}
