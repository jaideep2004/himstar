import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { listUserVideos } from "@/domains/videos/repositories/video-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "videos.upload");
    return jsonOk({ videos: await listUserVideos(user.id) });
  } catch (error) {
    return jsonError(error);
  }
}
