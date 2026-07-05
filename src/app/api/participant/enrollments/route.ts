import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { listUserEnrollments } from "@/domains/enrollments/repositories/enrollment-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    return jsonOk({ enrollments: await listUserEnrollments(user.id) });
  } catch (error) {
    return jsonError(error);
  }
}
