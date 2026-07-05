import { redirect } from "next/navigation";
import { getRoleDashboardPath } from "@/domains/auth/services/role-redirect";
import { getCurrentUser } from "@/domains/auth/services/session-cookie";

export default async function DashboardRouterPage() {
  const user = await getCurrentUser();

  if (!user) {
    redirect("/login");
  }

  redirect(getRoleDashboardPath(user.role));
}
