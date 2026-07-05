import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { submitJudgeScoreSchema } from "@/domains/judging/schemas";
import { submitJudgeScore } from "@/domains/judging/services/judge-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "judging.score");
    const input = submitJudgeScoreSchema.parse(await request.json());
    return jsonOk({ id: await submitJudgeScore({ judgeId: user.id, ...input }) }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

