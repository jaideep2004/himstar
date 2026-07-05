import Link from "next/link";
import AdminPanelSettingsOutlined from "@mui/icons-material/AdminPanelSettingsOutlined";
import FactCheckOutlined from "@mui/icons-material/FactCheckOutlined";
import StorageOutlined from "@mui/icons-material/StorageOutlined";

type ModuleAction = {
  label: string;
  href: string;
};

export function AdminModulePage({
  eyebrow,
  title,
  detail,
  actions,
}: {
  eyebrow: string;
  title: string;
  detail: string;
  actions: ModuleAction[];
}) {
  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">{eyebrow}</p>
        <h1>{title}</h1>
        <p className="page-head-desc">{detail}</p>
      </div>

      <div className="hero-stats-row" style={{ marginBottom: 28 }}>
        <article className="hero-stat card-elevated">
          <FactCheckOutlined style={{ fontSize: 22, color: "var(--primary)", marginBottom: 4 }} />
          <span className="hero-stat-label">Route</span>
          <strong className="hero-stat-value">Ready</strong>
          <span className="hero-stat-detail">Sidebar and protected page active.</span>
        </article>
        <article className="hero-stat card-elevated">
          <StorageOutlined style={{ fontSize: 22, color: "var(--primary)", marginBottom: 4 }} />
          <span className="hero-stat-label">Source Data</span>
          <strong className="hero-stat-value" style={{ fontSize: 14, color: "#f59e0b" }}>Domain Needed</strong>
          <span className="hero-stat-detail">Dedicated collection/API still required.</span>
        </article>
        <article className="hero-stat card-elevated">
          <AdminPanelSettingsOutlined style={{ fontSize: 22, color: "var(--primary)", marginBottom: 4 }} />
          <span className="hero-stat-label">Next Action</span>
          <strong className="hero-stat-value" style={{ fontSize: 14 }}>Use Linked Module</strong>
          <span className="hero-stat-detail">Related working routes below.</span>
        </article>
      </div>

      <div className="action-card-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))" }}>
        {actions.map((action) => (
          <Link className="card-elevated" href={action.href} key={action.href}
            style={{ padding: "14px 18px", display: "flex", alignItems: "center", gap: 8, fontSize: 14, textDecoration: "none" }}>
            <span aria-hidden="true" style={{ fontSize: 18, color: "var(--primary)" }}>&#8599;</span>
            {action.label}
          </Link>
        ))}
      </div>
    </main>
  );
}
