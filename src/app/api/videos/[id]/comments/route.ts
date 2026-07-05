import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { createVideoCommentSchema } from "@/domains/comments/schemas";
import {
  createVideoComment,
  listVideoComments,
} from "@/domains/comments/services/comment-service";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    return jsonOk({ comments: await listVideoComments(id) });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requirePermission(await getCurrentUser(), "comments.create");
    const { id } = await context.params;
    const input = createVideoCommentSchema.parse(await request.json());
    return jsonOk(
      { id: await createVideoComment({ videoId: id, userId: user.id, body: input.body }) },
      { status: 201 },
    );
  } catch (error) {
    return jsonError(error);
  }
}
