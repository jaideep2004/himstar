import { JudgePanelPage } from "@/components/judge-panel-page";
import { requirePageRole } from "@/lib/page-auth";

export default async function JudgePage() {
  await requirePageRole(["judge"]);
  return <JudgePanelPage />;
}
