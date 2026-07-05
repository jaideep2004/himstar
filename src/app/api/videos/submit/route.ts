import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { submitVideoSchema } from "@/domains/videos/schemas";
import { submitVideo } from "@/domains/videos/services/video-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "videos.upload");
    const input = submitVideoSchema.parse(await request.json());
    return jsonOk({ id: await submitVideo({ participantId: user.id, ...input }) }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}

