import { AdminShell } from "@/components/dashboard-shell";
import { requirePageRole } from "@/lib/page-auth";

export default async function AdminLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  await requirePageRole(["admin"]);
  return <AdminShell>{children}</AdminShell>;
}
