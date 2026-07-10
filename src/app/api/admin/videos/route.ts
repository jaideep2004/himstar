import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { findContestById } from "@/domains/contests/repositories/contest-repository";
import { findContestRoundById } from "@/domains/contests/repositories/contest-repository";
import { findUserById } from "@/domains/users/repositories/user-repository";
import { requirePermission } from "@/domains/permissions/guard";
import { listVideosByStatus } from "@/domains/videos/repositories/video-repository";
import type { VideoStatus } from "@/domains/videos/types";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "videos.moderate");
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status") as VideoStatus | null;
    const videos = await listVideosByStatus(status ?? undefined);

    const enriched = await Promise.all(videos.map(async (v) => {
      const [contest, round, user] = await Promise.all([
        findContestById(v.contestId).catch(() => null),
        findContestRoundById(v.roundId).catch(() => null),
        findUserById(v.participantId).catch(() => null),
      ]);
      return {
        ...v,
        contestTitle: contest?.title ?? null,
        roundTitle: round?.title ?? null,
        roundNumber: round?.roundNumber ?? null,
        participantName: user?.name ?? null,
      };
    }));

    return jsonOk({ videos: enriched });
  } catch (error) {
    return jsonError(error);
  }
}
