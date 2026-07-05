import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { updateContestRoundSchema } from "@/domains/contests/schemas";
import { updateContestRoundByAdmin } from "@/domains/contests/services/contest-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission(await getCurrentUser(), "contests.manage");
    const { id } = await context.params;
    const patch = updateContestRoundSchema.parse(await request.json());
    return jsonOk({ round: await updateContestRoundByAdmin({ roundId: id, patch }) });
  } catch (error) {
    return jsonError(error);
  }
}
