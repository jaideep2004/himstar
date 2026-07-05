import { findContestBySlug } from "@/domains/contests/repositories/contest-repository";
import { listApprovedVideos } from "@/domains/videos/repositories/video-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const contestSlug = searchParams.get("contest");
    const roundId = searchParams.get("roundId") ?? undefined;
    const contest = contestSlug ? await findContestBySlug(contestSlug) : null;
    return jsonOk({
      contest,
      videos: await listApprovedVideos({
        contestId: contest?._id?.toString(),
        roundId,
      }),
    });
  } catch (error) {
    return jsonError(error);
  }
}
