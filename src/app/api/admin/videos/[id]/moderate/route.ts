import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { moderateVideoSchema } from "@/domains/videos/schemas";
import { moderateVideo } from "@/domains/videos/services/video-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission(await getCurrentUser(), "videos.moderate");
    const { id } = await context.params;
    const input = moderateVideoSchema.parse(await request.json());
    return jsonOk({ video: await moderateVideo({ id, actorId: user.id, ...input }) });
  } catch (error) {
    return jsonError(error);
  }
}
