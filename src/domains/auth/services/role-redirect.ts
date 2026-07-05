import type { UserRole } from "@/domains/auth/types";

export function getRoleDashboardPath(role?: UserRole | string | null) {
  switch (role) {
    case "admin":
      return "/admin";
    case "judge":
      return "/judge";
    case "viewer":
      return "/viewer";
    case "participant":
    default:
      return "/participant";
  }
}
