import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { getAnalyticsSummary } from "@/domains/analytics/services/analytics-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "analytics.read");
    return jsonOk({ summary: await getAnalyticsSummary() });
  } catch (error) {
    return jsonError(error);
  }
}

