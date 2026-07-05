import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { videoUploadUrlSchema } from "@/domains/videos/schemas";
import { createVideoUploadUrl } from "@/domains/videos/services/video-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "videos.upload");
    const input = videoUploadUrlSchema.parse(await request.json());
    return jsonOk(await createVideoUploadUrl({ userId: user.id, ...input }));
  } catch (error) {
    return jsonError(error);
  }
}

