import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";
import { listAuditLogs } from "@/lib/audit";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "analytics.read");
    return jsonOk({ auditLogs: await listAuditLogs() });
  } catch (error) {
    return jsonError(error);
  }
}
