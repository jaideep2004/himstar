import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { getUserRank } from "@/domains/leaderboard/services/leaderboard-service";
import { listUserEnrollments } from "@/domains/enrollments/repositories/enrollment-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    const enrollments = await listUserEnrollments(user.id);
    const contestIds = [...new Set(enrollments.map((e) => e.contestId))];
    return jsonOk(await getUserRank({ userId: user.id, contestIds }));
  } catch (error) {
    return jsonError(error);
  }
}
