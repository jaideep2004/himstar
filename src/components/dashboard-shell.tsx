"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname, useRouter } from "next/navigation";
import AccountBalanceWalletOutlined from "@mui/icons-material/AccountBalanceWalletOutlined";
import AnalyticsOutlined from "@mui/icons-material/AnalyticsOutlined";
import ArticleOutlined from "@mui/icons-material/ArticleOutlined";
import CampaignOutlined from "@mui/icons-material/CampaignOutlined";
import DashboardOutlined from "@mui/icons-material/DashboardOutlined";
import EmojiEventsOutlined from "@mui/icons-material/EmojiEventsOutlined";
import FactCheckOutlined from "@mui/icons-material/FactCheckOutlined";
import GroupsOutlined from "@mui/icons-material/GroupsOutlined";
import HelpOutlineOutlined from "@mui/icons-material/HelpOutlineOutlined";
import HowToVoteOutlined from "@mui/icons-material/HowToVoteOutlined";
import LeaderboardOutlined from "@mui/icons-material/LeaderboardOutlined";
import ManageAccountsOutlined from "@mui/icons-material/ManageAccountsOutlined";
import MenuOutlined from "@mui/icons-material/MenuOutlined";
import NotificationsNoneOutlined from "@mui/icons-material/NotificationsNoneOutlined";
import PersonOutlineOutlined from "@mui/icons-material/PersonOutlineOutlined";
import RedeemOutlined from "@mui/icons-material/RedeemOutlined";
import SearchOutlined from "@mui/icons-material/SearchOutlined";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import SettingsOutlined from "@mui/icons-material/SettingsOutlined";
import ShieldOutlined from "@mui/icons-material/ShieldOutlined";
import UploadFileOutlined from "@mui/icons-material/UploadFileOutlined";
import VideoLibraryOutlined from "@mui/icons-material/VideoLibraryOutlined";
import { ThemeToggle } from "@/components/theme-toggle";

type ShellLink = {
  href: string;
  label: string;
  icon: ReactNode;
  badge?: string;
  children?: Array<{ href: string; label: string }>;
};

type AdminGroup = { label: string; items: ShellLink[] };

type Announcement = { _id?: string; title: string; body: string; audience: string; publishAt?: string };

const adminGroups: AdminGroup[] = [
  {
    label: "Management",
    items: [
      { href: "/admin", label: "Dashboard", icon: <DashboardOutlined /> },
      { href: "/admin/contests", label: "Contests", icon: <EmojiEventsOutlined />, children: [
        { href: "/admin/contests", label: "Contest control" },
        { href: "/admin/contests/new", label: "Create contest" },
        { href: "/admin/categories", label: "Contest categories" },
      ]},
      { href: "/admin/users", label: "Users", icon: <GroupsOutlined />, children: [
        { href: "/admin/users", label: "Directory" },
        { href: "/admin/users/create", label: "Create user" },
      ]},
      { href: "/admin/videos", label: "Video Review", icon: <VideoLibraryOutlined /> },
      { href: "/admin/kyc", label: "KYC Verification", icon: <FactCheckOutlined />, children: [
        { href: "/admin/kyc", label: "KYC queue" },
      ]},
      { href: "/admin/voting", label: "Votes & Scores", icon: <HowToVoteOutlined /> },
    ],
  },
  {
    label: "Finance",
    items: [
      { href: "/admin/transactions", label: "Transactions", icon: <ArticleOutlined /> },
      { href: "/admin/withdrawals", label: "Withdrawals", icon: <AccountBalanceWalletOutlined /> },
      { href: "/admin/rewards", label: "Rewards", icon: <RedeemOutlined /> },
      { href: "/admin/wallets", label: "Wallets", icon: <AccountBalanceWalletOutlined /> },
    ],
  },
  {
    label: "Content",
    items: [
      { href: "/admin/announcements", label: "Announcements", icon: <CampaignOutlined /> },
      { href: "/admin/notifications", label: "Notifications", icon: <CampaignOutlined /> },
    ],
  },
  {
    label: "System",
    items: [
      { href: "/admin/analytics", label: "Reports", icon: <AnalyticsOutlined /> },
      { href: "/admin/settings", label: "Settings", icon: <SettingsOutlined /> },
      { href: "/admin/roles", label: "Roles & Permissions", icon: <ManageAccountsOutlined /> },
      { href: "/admin/audit", label: "Audit Logs", icon: <ShieldOutlined /> },
    ],
  },
];

const participantLinks: ShellLink[] = [
  { href: "/participant", label: "Dashboard", icon: <DashboardOutlined /> },
  { href: "/participant/contests", label: "Explore", icon: <EmojiEventsOutlined /> },
  { href: "/participant/videos", label: "My Videos", icon: <UploadFileOutlined /> },
  { href: "/participant/vote", label: "Share & Vote", icon: <HowToVoteOutlined /> },
  { href: "/participant/leaderboard", label: "Leaderboard", icon: <LeaderboardOutlined /> },
  { href: "/participant/profile", label: "Profile", icon: <PersonOutlineOutlined /> },
  { href: "/participant/notifications", label: "Notifications", icon: <NotificationsNoneOutlined /> },
  { href: "/participant/settings", label: "Settings", icon: <SettingsOutlined /> },
];

function isActive(pathname: string, href: string) {
  const cleanHref = href.split("#")[0];
  if (href === "/admin" || href === "/participant") return pathname === cleanHref;
  return pathname.startsWith(cleanHref);
}

function Brand({ subtitle }: { subtitle?: string }) {
  return (
    <Link className="app-logo" href="/">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/images/bharatsetu.png" alt="" className="app-logo-mark" />
      <span>Himstar{subtitle ? <small>{subtitle}</small> : null}</span>
    </Link>
  );
}

function NotifDropdown({ mode }: { mode: "admin" | "participant" }) {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/announcements", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { announcements?: Announcement[] };
          if (!ignore) setAnnouncements(data.announcements ?? []);
        }
      } catch { if (!ignore) setAnnouncements([]); }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  const recent = announcements.slice(0, 5);
  const unread = announcements.length;

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  return (
    <div ref={ref} className="notif-dropdown-wrap" onMouseEnter={() => { clearTimeout(timeoutRef.current); setOpen(true); }} onMouseLeave={() => { timeoutRef.current = setTimeout(() => setOpen(false), 250); }}>
      <button className="icon-button notification-button" type="button" aria-label="View Notifications">
        <NotificationsNoneOutlined />
        {unread > 0 ? <span>{Math.min(unread, 99)}</span> : null}
      </button>
      {open ? (
        <div className="notif-dropdown">
          <div className="notif-dropdown-head">
            <strong>Notifications</strong>
            <Link className="notif-dropdown-link" href={mode === "admin" ? "/admin/notifications" : "/participant/notifications"} onClick={() => setOpen(false)}>View all</Link>
          </div>
          {recent.length === 0 ? (
            <div className="notif-dropdown-empty">No notifications yet</div>
          ) : (
            recent.map((a) => (
              <Link key={a._id ?? a.title} className="notif-dropdown-item" href={mode === "admin" ? "/admin/notifications" : "/participant/notifications"} onClick={() => setOpen(false)}>
                <strong>{a.title}</strong>
                <p>{a.body.length > 80 ? `${a.body.slice(0, 80)}...` : a.body}</p>
                <span>{a.audience} &middot; {a.publishAt ? new Date(a.publishAt).toLocaleDateString() : "recent"}</span>
              </Link>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

function UserDropdown({ mode }: { mode: "admin" | "participant" }) {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [open, setOpen] = useState(false);
  const router = useRouter();
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let ignore = false;
    async function load() {
      try {
        const res = await fetch("/api/auth/me", { cache: "no-store" });
        if (res.ok) {
          const data = (await res.json()) as { user?: { id: string; name: string; email: string; role: string } | null };
          if (!ignore && data.user) setUser(data.user);
        }
      } catch { if (!ignore) setUser(null); }
    }
    void load();
    return () => { ignore = true; };
  }, []);

  useEffect(() => {
    if (!open) return;
    function handleClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [open]);

  async function handleLogout() {
    try {
      const res = await fetch("/api/auth/logout", { method: "POST" });
      if (res.ok) router.push("/login");
    } catch { router.push("/login"); }
  }

  const initials = user?.name
    ?.split(" ")
    .map((s: string) => s[0])
    .join("")
    .toUpperCase()
    .slice(0, 2) ?? (mode === "admin" ? "AD" : "PR");

  return (
    <div ref={ref} className="user-dropdown-wrap" style={{ position: "relative" }}>
      <button
        className="user-chip"
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="User menu"
        style={{ cursor: "pointer", border: "none", background: "none", display: "flex", alignItems: "center", gap: 10, padding: "4px 8px", borderRadius: "var(--radius-sm)" }}
      >
        <span className="avatar">{initials}</span>
        <div style={{ textAlign: "left" }}>
          <strong style={{ fontSize: 13, display: "block" }}>{user?.name ?? (mode === "admin" ? "Admin" : "User")}</strong>
          <p className="mini-muted" style={{ fontSize: 11, margin: 0 }}>{user?.role ?? mode}</p>
        </div>
      </button>
      {open ? (
        <div
          style={{
            position: "absolute", top: "calc(100% + 6px)", right: 0, minWidth: 200,
            background: "var(--card-bg)", border: "1px solid var(--glass-border)",
            borderRadius: "var(--radius-md)", boxShadow: "var(--shadow-md)",
            padding: 6, zIndex: 100,
          }}
        >
          <div style={{ padding: "10px 12px", borderBottom: "1px solid var(--glass-border)", marginBottom: 4 }}>
            <strong style={{ fontSize: 13 }}>{user?.name ?? "User"}</strong>
            <p style={{ fontSize: 12, color: "var(--text-secondary)", margin: 0 }}>{user?.email ?? ""}</p>
          </div>
          <Link
            href={mode === "admin" ? "/admin/settings" : "/participant/profile"}
            className="dropdown-item"
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: "var(--radius-sm)", fontSize: 13, color: "var(--text-primary)", textDecoration: "none" }}
            onClick={() => setOpen(false)}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hover-bg)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <PersonOutlined style={{ fontSize: 18 }} /> Profile
          </Link>
          <button
            type="button"
            style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 12px", borderRadius: "var(--radius-sm)", fontSize: 13, background: "none", border: "none", color: "var(--text-primary)", cursor: "pointer", width: "100%" }}
            onClick={() => void handleLogout()}
            onMouseEnter={(e) => (e.currentTarget.style.background = "var(--hover-bg)")}
            onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
          >
            <LogoutOutlined style={{ fontSize: 18 }} /> Logout
          </button>
        </div>
      ) : null}
    </div>
  );
}

function Topbar({ mode, collapsed, onToggleSidebar }: { mode: "admin" | "participant"; collapsed: boolean; onToggleSidebar: () => void }) {
  const [searchQuery, setSearchQuery] = useState("");

  const router = useRouter();

  function handleSearch(e: React.FormEvent | React.KeyboardEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    const base = mode === "admin" ? "/admin" : "/participant";
    router.push(`${base}?search=${encodeURIComponent(q)}`);
  }

  return (
    <header className="dashboard-topbar">
      <button className="icon-button menu-button" type="button" aria-label={collapsed ? "Expand Sidebar" : "Collapse Sidebar"} aria-pressed={collapsed} onClick={onToggleSidebar}>
        <MenuOutlined />
      </button>
      <form className="search-box" onSubmit={handleSearch}>
        <SearchOutlined aria-hidden="true" />
        <input
          aria-label={mode === "admin" ? "Search admin" : "Search contests"}
          placeholder={mode === "admin" ? "Search anything\u2026" : "Search contests, talents, users\u2026"}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={(e) => { if (e.key === "Enter") handleSearch(e); }}
        />
      </form>
      <div className="topbar-actions">
        <ThemeToggle />
        <NotifDropdown mode={mode} />
        <UserDropdown mode={mode} />
      </div>
    </header>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <main className="admin-page">
      <div className={`dashboard-layout ${collapsed ? "dashboard-collapsed" : ""}`}>
        <aside className="dashboard-sidebar">
          <Brand subtitle="Admin Panel" />
          {adminGroups.map((group) => (
            <nav className="admin-nav-section" aria-label={group.label} key={group.label}>
              <p className="admin-nav-label">{group.label}</p>
              {group.items.map((item) => {
                const active = isActive(pathname, item.href) || item.children?.some((child) => isActive(pathname, child.href));
                return (
                    <div className={`nav-tree ${active ? "nav-tree-open" : ""}`} key={`${group.label}-${item.label}`}>
                    <Link className={`admin-nav-item ${active ? "admin-nav-item-active" : ""}`} href={item.href} title={collapsed ? item.label : undefined}>
                      <span>
                        <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                        <span className="nav-label">{item.label}</span>
                      </span>
                      <span aria-hidden="true">&rsaquo;</span>
                    </Link>
                    {item.children?.length ? (
                      <div className="nav-subitems">
                        {item.children.map((child) => (
                          <Link className={`nav-subitem ${isActive(pathname, child.href) ? "nav-subitem-active" : ""}`} href={child.href} key={child.href} title={collapsed ? child.label : undefined}>{child.label}</Link>
                        ))}
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </nav>
          ))}
          <section className="refer-card glass-card">
            <span className="mini-square"><HelpOutlineOutlined /></span>
            <div><h3>Need Help?</h3><p className="mini-muted">Check documentation.</p></div>
          </section>
        </aside>
        <section className="dashboard-main">
          <Topbar mode="admin" collapsed={collapsed} onToggleSidebar={() => setCollapsed((v) => !v)} />
          {children}
        </section>
      </div>
    </main>
  );
}

export function ParticipantShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <main className="role-page participant-dashboard">
      <div className={`dashboard-layout ${collapsed ? "dashboard-collapsed" : ""}`}>
        <aside className="dashboard-sidebar">
          <Brand />
          <nav className="side-nav" aria-label="Participant navigation">
              {participantLinks.map((item) => (
              <Link className={`admin-nav-item ${isActive(pathname, item.href) ? "admin-nav-item-active" : ""}`} href={item.href} key={item.label} title={collapsed ? item.label : undefined}>
                <span>
                  <span className="nav-icon" aria-hidden="true">{item.icon}</span>
                  <span className="nav-label">{item.label}</span>
                </span>
              </Link>
            ))}
          </nav>
          <section className="refer-card glass-card">
            <p className="mini-muted">Refer &amp; Earn</p>
            <h3>Earn up to Rs.5,000</h3>
            <p className="mini-muted">Invite friends and earn rewards.</p>
            <Link className="primary-link" href="/participant/wallet">Invite Now</Link>
          </section>
        </aside>
        <section className="dashboard-main">
          <Topbar mode="participant" collapsed={collapsed} onToggleSidebar={() => setCollapsed((v) => !v)} />
          {children}
        </section>
      </div>
    </main>
  );
}
