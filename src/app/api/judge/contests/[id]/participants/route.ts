import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listContestEnrollments } from "@/domains/enrollments/repositories/enrollment-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requirePermission(await getCurrentUser(), "judging.score");
    const { id } = await context.params;
    const enrollments = await listContestEnrollments(id);
    return jsonOk({ enrollments });
  } catch (error) {
    return jsonError(error);
  }
}
