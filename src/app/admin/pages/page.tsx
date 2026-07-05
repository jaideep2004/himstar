import { AdminModulePage } from "@/components/admin-module-page";

export default function AdminPagesPage() {
  return (
    <AdminModulePage
      eyebrow="CMS"
      title="Pages"
      detail="Static pages, policies, terms, and FAQs are managed through CMS page APIs."
      actions={[{ label: "CMS Desk", href: "/admin/cms" }]}
    />
  );
}
