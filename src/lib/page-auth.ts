import { redirect } from "next/navigation";
import type { UserRole } from "@/domains/auth/types";
import { getCurrentUser } from "@/domains/auth/services/session-cookie";

export async function requirePageRole(allowedRoles: UserRole[]) {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  if (!allowedRoles.includes(user.role)) {
    redirect("/dashboard");
  }

  return user;
}
