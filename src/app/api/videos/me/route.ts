import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { findContestById } from "@/domains/contests/repositories/contest-repository";
import { findContestRoundById } from "@/domains/contests/repositories/contest-repository";
import { listUserVideos } from "@/domains/videos/repositories/video-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET() {
  try {
    const user = await requirePermission(await getCurrentUser(), "videos.upload");
    const videos = await listUserVideos(user.id);

    const enriched = await Promise.all(videos.map(async (v) => {
      const [contest, round] = await Promise.all([
        findContestById(v.contestId).catch(() => null),
        findContestRoundById(v.roundId).catch(() => null),
      ]);
      return {
        ...v,
        contestTitle: contest?.title ?? null,
        roundTitle: round?.title ?? null,
        roundNumber: round?.roundNumber ?? null,
      };
    }));

    return jsonOk({ videos: enriched });
  } catch (error) {
    return jsonError(error);
  }
}
