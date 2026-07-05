import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { announcementUpdateSchema } from "@/domains/announcements/schemas";
import { updateAnnouncementStatus } from "@/domains/announcements/repositories/announcement-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission(await getCurrentUser(), "cms.manage");
    const { id } = await context.params;
    const input = announcementUpdateSchema.parse(await request.json());
    const announcement = await updateAnnouncementStatus(id, input.status);
    assertDomain(announcement, "Announcement not found.", 404);
    return jsonOk({ announcement });
  } catch (error) {
    return jsonError(error);
  }
}
