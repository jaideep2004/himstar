import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { createQuizQuestionSchema } from "@/domains/quiz/schemas";
import { listQuizQuestions } from "@/domains/quiz/repositories/quiz-repository";
import { createQuizQuestion } from "@/domains/quiz/services/quiz-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "quiz.manage");
    const search = new URL(request.url).searchParams;
    return jsonOk({
      questions: await listQuizQuestions({
        contestId: search.get("contestId") ?? undefined,
        roundId: search.get("roundId") ?? undefined,
      }),
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "quiz.manage");
    const input = createQuizQuestionSchema.parse(await request.json());
    const id = await createQuizQuestion(input);
    return jsonOk({ id }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
