import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { upsertHimstarScoreSchema } from "@/domains/leaderboard/schemas";
import { submitHimstarScore } from "@/domains/leaderboard/services/himstar-score-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.manage");
    const input = upsertHimstarScoreSchema.parse(await request.json());
    return jsonOk({
      score: await submitHimstarScore({ ...input, updatedBy: user.id }),
    });
  } catch (error) {
    return jsonError(error);
  }
}
