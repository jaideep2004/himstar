import { ViewerDashboardPage } from "@/components/viewer-dashboard-page";
import { requirePageRole } from "@/lib/page-auth";

export default async function ViewerPage() {
  await requirePageRole(["viewer"]);
  return <ViewerDashboardPage />;
}
