import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { updateContestRoundSchema } from "@/domains/contests/schemas";
import { deleteContestRoundByAdmin, updateContestRoundByAdmin } from "@/domains/contests/services/contest-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ roundId: string }> },
) {
  try {
    await requirePermission(await getCurrentUser(), "contests.manage");
    const { roundId } = await context.params;
    const patch = updateContestRoundSchema.parse(await request.json());
    return jsonOk({
      round: await updateContestRoundByAdmin({ roundId, patch }),
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ roundId: string }> },
) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.manage");
    const { roundId } = await context.params;
    return jsonOk({ round: await deleteContestRoundByAdmin({ roundId, actorId: user.id }) });
  } catch (error) {
    return jsonError(error);
  }
}
