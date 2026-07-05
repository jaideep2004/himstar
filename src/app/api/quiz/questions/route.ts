import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { listQuizQuestions } from "@/domains/quiz/repositories/quiz-repository";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "quiz.play");
    const search = new URL(request.url).searchParams;
    const contestId = search.get("contestId") ?? undefined;
    const roundId = search.get("roundId") ?? undefined;
    const questions = await listQuizQuestions({ contestId, roundId });

    return jsonOk({
      questions: questions.map((question) => ({
        _id: question._id,
        contestId: question.contestId,
        roundId: question.roundId,
        prompt: question.prompt,
        type: question.type,
        mediaUrl: question.mediaUrl,
        options: question.options,
        points: question.points,
        timeLimitSeconds: question.timeLimitSeconds,
        createdAt: question.createdAt,
        updatedAt: question.updatedAt,
      })),
    });
  } catch (error) {
    return jsonError(error);
  }
}
