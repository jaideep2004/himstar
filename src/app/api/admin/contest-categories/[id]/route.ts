import { updateContestCategorySchema } from "@/domains/contests/schemas";
import {
  deleteContestCategory,
  updateContestCategoryByAdmin,
} from "@/domains/contests/services/category-service";
import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    await requirePermission(await getCurrentUser(), "contests.manage");
    const { id } = await context.params;
    const patch = updateContestCategorySchema.parse(await request.json());
    return jsonOk({
      category: await updateContestCategoryByAdmin({ id, patch }),
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requirePermission(
      await getCurrentUser(),
      "contests.manage",
    );
    const { id } = await context.params;
    return jsonOk({ category: await deleteContestCategory({ id, actorId: user.id }) });
  } catch (error) {
    return jsonError(error);
  }
}
