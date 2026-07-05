import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listContestRounds } from "@/domains/contests/repositories/contest-repository";
import { createContestRoundSchema } from "@/domains/contests/schemas";
import { createContestRound } from "@/domains/contests/services/contest-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission(await getCurrentUser(), "contests.manage");
    const { id } = await context.params;
    return jsonOk({ rounds: await listContestRounds(id) });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission(await getCurrentUser(), "contests.manage");
    const { id } = await context.params;
    const input = createContestRoundSchema.parse(await request.json());
    const roundId = await createContestRound({ contestId: id, ...input });
    return jsonOk({ id: roundId }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
