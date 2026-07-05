import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import {
  createRewardRule,
  getAllRewardRules,
} from "@/domains/rewards/services/reward-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "rewards.read");
    return jsonOk({ rules: await getAllRewardRules() });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "rewards.manage");
    return jsonOk({ rule: await createRewardRule(await request.json()) }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
