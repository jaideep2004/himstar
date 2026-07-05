import { findContestById } from "@/domains/contests/repositories/contest-repository";
import { updateContestSchema } from "@/domains/contests/schemas";
import {
  deleteContestByAdmin,
  updateContestByAdmin,
} from "@/domains/contests/services/contest-service";
import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    await requirePermission(await getCurrentUser(), "contests.manage");
    const { id } = await context.params;
    return jsonOk({ contest: await findContestById(id) });
  } catch (error) {
    return jsonError(error);
  }
}

export async function PATCH(request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.manage");
    const { id } = await context.params;
    const patch = updateContestSchema.parse(await request.json());
    return jsonOk({
      contest: await updateContestByAdmin({
        contestId: id,
        actorId: user.id,
        patch,
      }),
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function DELETE(_request: Request, context: { params: Promise<{ id: string }> }) {
  try {
    const user = await requirePermission(await getCurrentUser(), "contests.manage");
    const { id } = await context.params;
    return jsonOk({
      contest: await deleteContestByAdmin({
        contestId: id,
        actorId: user.id,
        reason: "admin_delete",
      }),
    });
  } catch (error) {
    return jsonError(error);
  }
}
