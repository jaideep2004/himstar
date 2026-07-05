import { getDb } from "@/lib/db";
import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";
import type { QuizRoom } from "@/domains/quiz/types";

export async function GET() {
  try {
    await requirePermission(await getCurrentUser(), "quiz.manage");
    const db = await getDb();
    const rooms = await db.collection<QuizRoom>("quiz_rooms").find({}).sort({ createdAt: -1 }).limit(100).toArray();
    const quizzes = await Promise.all(
      rooms.map(async (room) => {
        const count = await db.collection("quiz_questions").countDocuments({ contestId: room.contestId, roundId: room.roundId ?? "" });
        return { _id: room._id?.toString(), title: `Room ${room.code}`, status: room.status, contestId: room.contestId, questions: count };
      }),
    );
    return jsonOk({ quizzes });
  } catch (error) {
    return jsonError(error);
  }
}
