import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { createQuizRoomSchema } from "@/domains/quiz/schemas";
import { createQuizRoom } from "@/domains/quiz/services/quiz-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function POST(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "quiz.manage");
    const input = createQuizRoomSchema.parse(await request.json());
    const id = await createQuizRoom(input);
    return jsonOk({ id }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
