import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { announcementCreateSchema } from "@/domains/announcements/schemas";
import { insertAnnouncement, listAnnouncements } from "@/domains/announcements/repositories/announcement-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "cms.manage");
    return jsonOk({ announcements: await listAnnouncements() });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "cms.manage");
    const input = announcementCreateSchema.parse(await request.json());
    const now = new Date();
    const id = await insertAnnouncement({
      ...input,
      publishAt: input.publishAt ? new Date(input.publishAt) : undefined,
      createdAt: now,
      createdBy: user.id,
      updatedAt: now,
    });
    return jsonOk({ id }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
