import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { rewardRuleUpdateSchema } from "@/domains/rewards/schemas";
import { changeRewardRuleStatus } from "@/domains/rewards/services/reward-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requirePermission(await getCurrentUser(), "rewards.manage");
    const { id } = await context.params;
    const input = rewardRuleUpdateSchema.parse(await request.json());
    return jsonOk({ rule: await changeRewardRuleStatus(id, input) });
  } catch (error) {
    return jsonError(error);
  }
}
