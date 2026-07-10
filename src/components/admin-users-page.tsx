"use client";

import { useEffect, useMemo, useState } from "react";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import PersonSearchOutlined from "@mui/icons-material/PersonSearchOutlined";
import { toast } from "sonner";
import {
  ConfirmDialog,
  DataPanel,
  StatusPill,
} from "@/components/ui/workspace";

type AdminUser = {
  id: string;
  name: string;
  email: string;
  phone: string;
  age?: number;
  address?: {
    countryName?: string;
    stateName?: string;
    cityName?: string;
    line1?: string;
  };
  contestCategoryInterested?: string;
  role: "admin" | "participant" | "viewer" | "judge";
  status: "active" | "blocked";
  kycStatus: "not_submitted" | "pending" | "approved" | "rejected" | "resubmission_required";
  createdAt?: string;
};

function kycPillClass(status: string): string {
  const map: Record<string, string> = {
    approved: "pill-soft-success",
    pending: "pill-soft-warning",
    rejected: "pill-soft-danger",
    resubmission_required: "pill-soft-warning",
    not_submitted: "pill-soft-neutral",
  };
  return map[status] ?? "pill-soft-neutral";
}

function roleColor(role: string): string {
  const map: Record<string, string> = {
    admin: "pill-soft-primary",
    judge: "pill-soft-info",
    participant: "pill-soft-success",
    viewer: "pill-soft-neutral",
  };
  return map[role] ?? "pill-soft-neutral";
}

export function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [status, setStatus] = useState<"loading" | "idle" | "error">("loading");
  const [roleFilter, setRoleFilter] = useState<"all" | AdminUser["role"]>("all");
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<AdminUser | null>(null);
  const [pendingUserAction, setPendingUserAction] = useState<AdminUser | null>(null);
  const [pendingDeleteUser, setPendingDeleteUser] = useState<AdminUser | null>(null);

  async function loadUsers() {
    try {
      const query = roleFilter === "all" ? "" : `?role=${roleFilter}`;
      const res = await fetch(`/api/admin/users${query}`, { cache: "no-store" });
      const data = (await res.json()) as { users?: AdminUser[]; error?: string };
      if (!res.ok) { setStatus("error"); toast.error(data.error ?? "Unable to load users."); return; }
      setUsers(data.users ?? []);
      setStatus("idle");
    } catch { setStatus("error"); toast.error("Unable to load users."); }
  }

  async function deleteUser(id: string) {
    try {
      const res = await fetch(`/api/admin/users/${id}`, { method: "DELETE" });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) { toast.error(data.error ?? "Unable to delete user."); return; }
      toast.success("User deleted.");
      await loadUsers();
    } catch { toast.error("Unable to delete user."); }
  }

  async function updateUser(id: string, patch: Partial<Pick<AdminUser, "status" | "role">>) {
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(patch),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) { setStatus("error"); toast.error(data.error ?? "Unable to update user."); return; }
      toast.success(patch.status === "blocked" ? "User blocked." : "User reactivated.");
      await loadUsers();
    } catch { setStatus("error"); toast.error("Unable to update user."); }
  }

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const query = roleFilter === "all" ? "" : `?role=${roleFilter}`;
        const res = await fetch(`/api/admin/users${query}`, { cache: "no-store" });
        const data = (await res.json()) as { users?: AdminUser[]; error?: string };
        if (ignore) return;
        if (!res.ok) { setStatus("error"); toast.error(data.error ?? "Unable to load users."); return; }
        setUsers(data.users ?? []);
        setStatus("idle");
      } catch { if (!ignore) { setStatus("error"); toast.error("Unable to load users."); } }
    }
    void load();
    return () => { ignore = true; };
  }, [roleFilter]);

  const counts = useMemo(() => ({
    total: users.length,
    judges: users.filter((u) => u.role === "judge").length,
    participants: users.filter((u) => u.role === "participant").length,
    blocked: users.filter((u) => u.status === "blocked").length,
  }), [users]);

  const visibleUsers = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) => [u.name, u.email, u.phone, u.role, u.kycStatus, u.status].join(" ").toLowerCase().includes(q));
  }, [search, users]);

  return (
    <main className="ops-page">
      <div className="page-head">
        <p className="page-head-eyebrow">Identity control</p>
        <h1>User Management</h1>
        <p className="page-head-desc">Search users, provision judges, review KYC state, and block/reactivate access without deleting accounts.</p>
      </div>

      <div className="hero-stats-row">
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Total</span>
          <strong className="hero-stat-value">{counts.total}</strong>
          <span className="hero-stat-detail">Registered users</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Judges</span>
          <strong className="hero-stat-value" style={{ color: "#38b2f6" }}>{counts.judges}</strong>
          <span className="hero-stat-detail">Scoring access</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Participants</span>
          <strong className="hero-stat-value" style={{ color: "#22c55e" }}>{counts.participants}</strong>
          <span className="hero-stat-detail">Contest enrollment</span>
        </article>
        <article className="hero-stat card-elevated">
          <span className="hero-stat-label">Blocked</span>
          <strong className="hero-stat-value" style={{ color: "#ef4444" }}>{counts.blocked}</strong>
          <span className="hero-stat-detail">Access revoked</span>
        </article>
      </div>

      <div className="data-actions">
        <div className="search-inline" style={{ minWidth: 260 }}>
          <PersonSearchOutlined style={{ fontSize: 18 }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name, email, phone, role..." />
        </div>
        <div className="spacer" />
        <div className="tab-group">
          {(["all", "participant", "judge", "viewer", "admin"] as const).map((role) => (
            <button className={`tab-item ${roleFilter === role ? "tab-item-active" : ""}`} key={role} type="button" onClick={() => setRoleFilter(role)}>
              {role}
            </button>
          ))}
        </div>
      </div>

      <DataPanel title="Directory" description="Click a row to inspect profile details and access controls.">
          <div className="table-wrap">
            <table className="table-inner">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>KYC</th>
                  <th>Status</th>
                  <th>Profile</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {status === "loading" ? (
                  Array.from({ length: 5 }).map((_, i) => (
                    <tr key={i}>
                      <td><span className="skeleton-bar" style={{ width: "60%", height: 18, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: 60, height: 22, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: 50, height: 22, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: 50, height: 22, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: "40%", height: 14, display: "inline-block" }} /></td>
                      <td><span className="skeleton-bar" style={{ width: 70, height: 30, display: "inline-block" }} /></td>
                    </tr>
                  ))
                ) : null}
                {visibleUsers.length === 0 && status === "idle" ? (
                  <tr><td colSpan={6} style={{ textAlign: "center", padding: 32, color: "var(--text-secondary)" }}>No users found.</td></tr>
                ) : null}
                {visibleUsers.map((user) => (
                  <tr key={user.id} onClick={() => setSelectedUser(user)} style={{ cursor: "pointer" }}>
                    <td>
                      <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
                        <span className="avatar" style={{ width: 36, height: 36, fontSize: 14, flex: "0 0 36px" }}>{user.name.slice(0, 2).toUpperCase()}</span>
                        <div>
                          <strong>{user.name}</strong>
                          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{user.email}</div>
                          <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{user.phone}</div>
                        </div>
                      </div>
                    </td>
                    <td><span className={`pill-soft ${roleColor(user.role)}`}>{user.role}</span></td>
                    <td><span className={`pill-soft ${kycPillClass(user.kycStatus)}`}>{user.kycStatus.replaceAll("_", " ")}</span></td>
                    <td><StatusPill value={user.status} /></td>
                    <td style={{ fontSize: 13, color: "var(--text-secondary)" }}>
                      <div>Age {user.age ?? "-"}</div>
                      <div>{user.contestCategoryInterested ?? "No category"}</div>
                      <div>{[user.address?.cityName, user.address?.stateName, user.address?.countryName].filter(Boolean).join(", ") || "No address"}</div>
                    </td>
                    <td>
                      {user.role === "admin" ? (
                        <span className="pill-soft pill-soft-neutral">Protected</span>
                      ) : (
                        <div style={{ display: "flex", gap: 6 }}>
                          <button
                            className={`btn-compact ${user.status === "active" ? "btn-compact-danger" : "btn-compact-primary"}`}
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setPendingUserAction(user); }}
                          >
                            {user.status === "active" ? "Block" : "Reactivate"}
                          </button>
                          <button
                            className="btn-compact btn-compact-danger"
                            type="button"
                            onClick={(e) => { e.stopPropagation(); setPendingDeleteUser(user); }}
                          >
                            Delete
                          </button>
                        </div>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedUser ? (
            <aside className="user-detail-drawer" style={{ position: "fixed", top: "50%", left: "50%", transform: "translate(-50%, -50%)", zIndex: 80, width: "min(440px, 92vw)", maxHeight: "80vh", overflow: "auto" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ display: "flex", gap: 14, alignItems: "center" }}>
                  <span className="avatar" style={{ width: 48, height: 48, fontSize: 18 }}>{selectedUser.name.slice(0, 2).toUpperCase()}</span>
                  <div>
                    <div style={{ fontSize: 11, fontWeight: 800, textTransform: "uppercase", letterSpacing: "0.06em", color: "var(--text-muted)", marginBottom: 2 }}>User profile</div>
                    <strong style={{ fontSize: 20, fontWeight: 950 }}>{selectedUser.name}</strong>
                    <div style={{ fontSize: 13, color: "var(--text-secondary)", marginTop: 2 }}>{selectedUser.email}</div>
                  </div>
                </div>
                <button className="icon-button" type="button" onClick={() => setSelectedUser(null)} aria-label="Close" style={{ flex: "0 0 36px", height: 36 }}>
                  <CloseOutlined style={{ fontSize: 18 }} />
                </button>
              </div>

              <hr className="section-divider" style={{ margin: "16px 0" }} />

              <div style={{ display: "grid", gap: 16 }}>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div className="detail-item"><dt>Phone</dt><dd>{selectedUser.phone}</dd></div>
                  <div className="detail-item"><dt>Role</dt><dd><span className={`pill-soft ${roleColor(selectedUser.role)}`}>{selectedUser.role}</span></dd></div>
                </div>
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
                  <div className="detail-item"><dt>KYC Status</dt><dd><span className={`pill-soft ${kycPillClass(selectedUser.kycStatus)}`}>{selectedUser.kycStatus.replaceAll("_", " ")}</span></dd></div>
                  <div className="detail-item"><dt>Account</dt><dd><StatusPill value={selectedUser.status} /></dd></div>
                </div>
                <div className="detail-item">
                  <dt>Location</dt>
                  <dd>{[selectedUser.address?.cityName, selectedUser.address?.stateName, selectedUser.address?.countryName].filter(Boolean).join(", ") || "Not provided"}</dd>
                </div>
                {selectedUser.age ? (
                  <div className="detail-item"><dt>Age</dt><dd>{selectedUser.age} yrs</dd></div>
                ) : null}
                {selectedUser.contestCategoryInterested ? (
                  <div className="detail-item"><dt>Interested in</dt><dd>{selectedUser.contestCategoryInterested}</dd></div>
                ) : null}
              </div>
            </aside>
          ) : null}

          {selectedUser && (
            <div
              style={{ position: "fixed", inset: 0, zIndex: 70, background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
              onClick={() => setSelectedUser(null)}
            />
          )}
        </DataPanel>

      <ConfirmDialog
        open={Boolean(pendingUserAction)}
        title={pendingUserAction?.status === "active" ? "Block this user?" : "Reactivate this user?"}
        description="This changes account access without deleting identity, KYC, wallet, contest, or audit records."
        confirmLabel={pendingUserAction?.status === "active" ? "Block user" : "Reactivate user"}
        tone={pendingUserAction?.status === "active" ? "danger" : "default"}
        onCancel={() => setPendingUserAction(null)}
        onConfirm={() => {
          if (!pendingUserAction) return;
          void updateUser(pendingUserAction.id, {
            status: pendingUserAction.status === "active" ? "blocked" : "active",
          });
          setPendingUserAction(null);
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDeleteUser)}
        title="Delete this user?"
        description="This permanently removes the user account. This action cannot be undone."
        confirmLabel="Delete user"
        tone="danger"
        onCancel={() => setPendingDeleteUser(null)}
        onConfirm={() => {
          if (!pendingDeleteUser) return;
          void deleteUser(pendingDeleteUser.id);
          setPendingDeleteUser(null);
        }}
      />
    </main>
  );
}
