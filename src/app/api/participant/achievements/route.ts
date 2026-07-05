import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { getUserAchievements, seedDefaultDefinitions } from "@/domains/achievements/services/achievement-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.enroll");
    await seedDefaultDefinitions();
    return jsonOk({ achievements: await getUserAchievements(user.id) });
  } catch (error) {
    return jsonError(error);
  }
}
