import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import {
  listNotificationTemplates,
  upsertNotificationTemplate,
} from "@/domains/notifications/repositories/notification-repository";
import { notificationTemplateSchema } from "@/domains/notifications/schemas";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "cms.manage");
    return jsonOk({ templates: await listNotificationTemplates() });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "cms.manage");
    const template = notificationTemplateSchema.parse(await request.json());
    await upsertNotificationTemplate({ ...template, updatedAt: new Date() });
    return jsonOk({ ok: true });
  } catch (error) {
    return jsonError(error);
  }
}
