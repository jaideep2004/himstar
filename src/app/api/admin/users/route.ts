import { getCurrentUser } from "@/domains/auth/services/session-cookie";
import { requirePermission } from "@/domains/permissions/guard";
import { adminCreateUserSchema } from "@/domains/users/schemas";
import {
  createUserByAdmin,
  listAdminUsers,
} from "@/domains/users/services/admin-user-service";
import type { User } from "@/domains/users/types";
import { jsonError, jsonOk } from "@/lib/http";

export async function GET(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "users.read");
    const role = new URL(request.url).searchParams.get("role") as User["role"] | null;
    return jsonOk({
      users: await listAdminUsers({
        role: role ?? undefined,
        limit: 100,
      }),
    });
  } catch (error) {
    return jsonError(error);
  }
}

export async function POST(request: Request) {
  try {
    await requirePermission(await getCurrentUser(), "users.manage");
    const input = adminCreateUserSchema.parse(await request.json());
    return jsonOk({ user: await createUserByAdmin(input) }, { status: 201 });
  } catch (error) {
    return jsonError(error);
  }
}
