import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { startQuizAttemptSchema } from "@/domains/quiz/schemas";
import { startQuizAttempt } from "@/domains/quiz/services/quiz-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    const user = await requirePermission(await getCurrentUser(), "quiz.play");
    const input = startQuizAttemptSchema.parse(await request.json());
    const id = await startQuizAttempt({ ...input, participantId: user.id });
    return jsonOk({ id }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
