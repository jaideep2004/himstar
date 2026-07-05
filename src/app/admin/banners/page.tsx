import { AdminModulePage } from "@/components/admin-module-page";

export default function AdminBannersPage() {
  return (
    <AdminModulePage
      eyebrow="CMS"
      title="Banners"
      detail="Homepage and contest banners are stored through CMS banner APIs."
      actions={[{ label: "CMS Desk", href: "/admin/cms" }]}
    />
  );
}
