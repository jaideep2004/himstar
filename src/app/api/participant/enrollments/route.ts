import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { findContestById } from "@/domains/contests/repositories/contest-repository";
import { listUserEnrollments } from "@/domains/enrollments/repositories/enrollment-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    const enrollments = await listUserEnrollments(user.id);

    const enriched = await Promise.all(enrollments.map(async (e) => {
      const contest = await findContestById(e.contestId).catch(() => null);
      return { ...e, contestTitle: contest?.title ?? null };
    }));

    return jsonOk({ enrollments: enriched });
  } catch (error) {
    return jsonError(error);
  }
}
