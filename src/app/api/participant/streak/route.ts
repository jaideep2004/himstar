import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { getStreak, recordActivity } from "@/domains/streak/services/streak-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    await recordActivity(user.id);
    const streak = await getStreak(user.id);
    return jsonOk(streak);
  } catch (error) {
    return jsonError(error);
  }
}
