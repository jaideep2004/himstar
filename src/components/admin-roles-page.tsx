"use client";

import CheckCircleOutlined from "@mui/icons-material/CheckCircleOutlined";
import CancelOutlined from "@mui/icons-material/CancelOutlined";
import { rolePermissions, type Permission } from "@/domains/permissions/registry";

const allPermissions: Permission[] = [
  "users.read", "users.manage", "kyc.review",
  "contests.manage", "contests.enroll",
  "videos.moderate", "videos.upload",
  "votes.create", "judging.score",
  "quiz.manage", "quiz.play",
  "wallet.withdraw", "wallet.approveWithdrawal",
  "analytics.read", "cms.manage",
];

const roles = ["admin", "participant", "viewer", "judge"] as const;

export function AdminRolesPage() {
  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Permissions</p>
        <h1>Roles & Permissions</h1>
        <p className="page-head-desc">Server-side permission registry. Edit code + migration for role changes; no silent dashboard-only grants.</p>
      </div>

      <div className="hero-stats-row" style={{ marginBottom: 28 }}>
        {roles.map((role) => (
          <article className="hero-stat card-elevated" key={role}>
            <span className="hero-stat-label" style={{ textTransform: "capitalize" }}>{role}</span>
            <strong className="hero-stat-value">{rolePermissions[role].length}</strong>
            <span className="hero-stat-detail">permissions assigned</span>
          </article>
        ))}
      </div>

      <div className="table-wrap">
        <table className="table-inner">
          <thead>
            <tr>
              <th>Permission</th>
              {roles.map((role) => <th key={role} style={{ textTransform: "capitalize", textAlign: "center" }}>{role}</th>)}
            </tr>
          </thead>
          <tbody>
            {allPermissions.map((permission, idx) => (
              <tr key={permission} style={{ animation: `fadeSlideIn 0.2s ease ${idx * 0.03}s both` }}>
                <td><code className="code-id">{permission}</code></td>
                {roles.map((role) => {
                  const has = rolePermissions[role].includes(permission);
                  return (
                    <td key={`${role}-${permission}`} style={{ textAlign: "center" }}>
                      {has
                        ? <CheckCircleOutlined style={{ fontSize: 20, color: "#22c55e", verticalAlign: "middle" }} />
                        : <CancelOutlined style={{ fontSize: 20, color: "var(--text-muted)", verticalAlign: "middle" }} />
                      }
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
