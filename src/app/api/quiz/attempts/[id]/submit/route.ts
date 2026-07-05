import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { submitQuizAttemptSchema } from "@/domains/quiz/schemas";
import { submitQuizAttempt } from "@/domains/quiz/services/quiz-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requirePermission(await getCurrentUser(), "quiz.play");
    const { id } = await context.params;
    const input = submitQuizAttemptSchema.parse(await request.json());
    return jsonOk({
      attempt: await submitQuizAttempt({
        attemptId: id,
        participantId: user.id,
        answers: input.answers,
      }),
    });
  } catch (error) {
    return jsonError(error);
  }
}
