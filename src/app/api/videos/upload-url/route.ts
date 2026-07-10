import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { saveVideoFile } from "@/domains/videos/services/video-service";
import { assertDomain } from "@/lib/errors";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "videos.upload");
    const form = await request.formData();
    const file = form.get("file");
    const contestId = form.get("contestId");
    const roundId = form.get("roundId");
    const durationSeconds = form.get("durationSeconds");

    assertDomain(file instanceof File, "Video file is required.", 400);
    assertDomain(typeof contestId === "string" && contestId.length > 0, "contestId is required.", 400);
    assertDomain(typeof roundId === "string" && roundId.length > 0, "roundId is required.", 400);
    assertDomain(typeof durationSeconds === "string" && durationSeconds.length > 0, "durationSeconds is required.", 400);

    return jsonOk(await saveVideoFile({
      userId: user.id,
      contestId,
      roundId,
      file,
      durationSeconds: Number(durationSeconds),
    }), { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
