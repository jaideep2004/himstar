import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { listPendingVideos } from "@/domains/videos/repositories/video-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "videos.moderate");
    return jsonOk({ videos: await listPendingVideos() });
  } catch (error) {
    return jsonError(error);
  }
}

