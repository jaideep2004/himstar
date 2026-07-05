import { getQuizLeaderboard } from "@/domains/quiz/services/quiz-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(request: Request) {
  try {
    const search = new URL(request.url).searchParams;
    return jsonOk({
      leaderboard: await getQuizLeaderboard({
        contestId: search.get("contestId") ?? undefined,
        roomId: search.get("roomId") ?? undefined,
      }),
    });
  } catch (error) {
    return jsonError(error);
  }
}
