import type { SessionUser } from "@/domains/auth/types";
import { writeAuditLog } from "@/lib/audit";
import { assertDomain } from "@/lib/errors";
import { can, type Permission } from "./registry";

export async function requirePermission(
  user: SessionUser | null,
  permission: Permission,
) {
  assertDomain(user, "Authentication required.", 401);

  if (!can(user.role, permission)) {
    await writeAuditLog({
      actorId: user.id,
      action: "permission.denied",
      entityType: "permission",
      entityId: permission,
      metadata: { role: user.role },
    });
  }

  assertDomain(can(user.role, permission), "Permission denied.", 403);
  return user;
}

