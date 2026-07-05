import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { platformSettingsSchema } from "@/domains/settings/schemas";
import { getPlatformSettings, updatePlatformSettings } from "@/domains/settings/repositories/settings-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "cms.manage");
    return jsonOk({ settings: await getPlatformSettings() });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "cms.manage");
    const input = platformSettingsSchema.parse(await request.json());
    return jsonOk({ settings: await updatePlatformSettings({ ...input, updatedBy: user.id }) });
  } catch (error) {
    return jsonError(error);
  }
}
