import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { findContestById } from "@/domains/contests/repositories/contest-repository";
import { transitionContestSchema } from "@/domains/contests/schemas";
import { transitionContestState } from "@/domains/contests/services/contest-service";
import { requirePermission } from "@/domains/permissions/guard";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.manage");
    const { id } = await context.params;
    const contest = await findContestById(id);
    assertDomain(contest, "Contest not found.", 404);
    const input = transitionContestSchema.parse(await request.json());
    return jsonOk({
      contest: await transitionContestState({
        contestId: id,
        actorId: user.id,
        from: contest.state,
        to: input.to,
      }),
    });
  } catch (error) {
    return jsonError(error);
  }
}
