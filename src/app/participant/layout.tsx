import { ParticipantShell } from "@/components/dashboard-shell";
import { requirePageRole } from "@/lib/page-auth";

export default async function ParticipantLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requirePageRole(["participant"]);
  return <ParticipantShell>{children}</ParticipantShell>;
}
