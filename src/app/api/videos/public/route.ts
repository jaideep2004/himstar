import { findContestById, findContestBySlug } from "@/domains/contests/repositories/contest-repository";
import { findContestRoundById } from "@/domains/contests/repositories/contest-repository";
import { findUserById } from "@/domains/users/repositories/user-repository";
import { listApprovedVideos } from "@/domains/videos/repositories/video-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const contestSlug = searchParams.get("contest");
    const roundId = searchParams.get("roundId") ?? undefined;
    const contest = contestSlug ? await findContestBySlug(contestSlug) : null;
    const videos = await listApprovedVideos({
      contestId: contest?._id?.toString(),
      roundId,
    });

    const enriched = await Promise.all(videos.map(async (v) => {
      const [c, r, u] = await Promise.all([
        findContestById(v.contestId).catch(() => null),
        findContestRoundById(v.roundId).catch(() => null),
        findUserById(v.participantId).catch(() => null),
      ]);
      return {
        ...v,
        contestTitle: c?.title ?? null,
        contestSlug: c?.slug ?? null,
        roundTitle: r?.title ?? null,
        participantName: u?.name ?? null,
      };
    }));

    return jsonOk({ contest, videos: enriched });
  } catch (error) {
    return jsonError(error);
  }
}
