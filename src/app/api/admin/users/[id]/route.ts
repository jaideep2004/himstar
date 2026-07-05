import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { adminUpdateUserSchema } from "@/domains/users/schemas";
import { deleteUserByAdmin, updateUserByAdmin } from "@/domains/users/services/admin-user-service";
import { jsonError, jsonOk } from "@/lib/http";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requirePermission(await getCurrentUser(), "users.manage");
    const { id } = await context.params;
    return jsonOk({ user: await deleteUserByAdmin({ id, actorId: actor.id }) });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const actor = await requirePermission(await getCurrentUser(), "users.manage");
    const { id } = await context.params;
    const input = adminUpdateUserSchema.parse(await request.json());
    return jsonOk({
      user: await updateUserByAdmin({ id, actorId: actor.id, ...input }),
    });
  } catch (error) {
    return jsonError(error);
  }
}
