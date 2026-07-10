"use client";

import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import LogoutOutlined from "@mui/icons-material/LogoutOutlined";
import PersonOutlined from "@mui/icons-material/PersonOutlined";
import MenuOutlined from "@mui/icons-material/MenuOutlined";
import CloseOutlined from "@mui/icons-material/CloseOutlined";
import { ThemeToggle } from "@/components/theme-toggle";

const navLinks = [
  { href: "/contests", label: "Contests" },
  { href: "/videos", label: "Videos" },
  { href: "/leaderboard", label: "Leaderboard" },
];

export function PublicHeader() {
  const [user, setUser] = useState<{ id: string; name: string; email: string; role: string } | null>(null);
  const [open, setOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();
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
      } catch { /* ignore */ }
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

  const name = user?.name ?? "";
  const initials = name
    ? name.split(" ").map((s) => s[0]).join("").toUpperCase().slice(0, 2)
    : "??";

  return (
    <header className="public-header">
      <div className="public-header-inner">
        <Link className="public-header-logo" href="/">
          <img src="/images/bharatsetu.png" alt="" className="app-logo-mark" />
          <span>Himstar</span>
        </Link>

        <nav className={`public-header-nav${mobileOpen ? " public-header-nav--open" : ""}`}>
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`public-header-link${pathname.startsWith(link.href) ? " public-header-link--active" : ""}`}
              onClick={() => setMobileOpen(false)}
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="public-header-actions">
          <ThemeToggle />
          {user ? (
            <div ref={ref} style={{ position: "relative" }}>
              <button
                className="public-header-avatar"
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label="User menu"
              >
                <span className="avatar">{initials}</span>
                {user.role === "admin" ? <span className="public-header-role">Admin</span> : null}
              </button>
              {open ? (
                <div className="public-header-dropdown">
                  <div className="public-header-dropdown-head">
                    <strong>{user.name}</strong>
                    <p>{user.email}</p>
                    <span className="mini-muted">{user.role}</span>
                  </div>
                  <Link
                    href={user.role === "admin" ? "/admin" : user.role === "judge" ? "/judge" : "/participant"}
                    className="dropdown-item"
                    onClick={() => setOpen(false)}
                  >
                    <PersonOutlined style={{ fontSize: 18 }} /> Dashboard
                  </Link>
                  <button
                    type="button"
                    className="dropdown-item"
                    onClick={() => { void handleLogout(); setOpen(false); }}
                  >
                    <LogoutOutlined style={{ fontSize: 18 }} /> Logout
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="public-header-auth">
              <Link className="secondary-link" href="/login" style={{ fontSize: 13 }}>Log In</Link>
              <Link className="nav-cta" href="/register" style={{ fontSize: 13 }}>Sign Up</Link>
            </div>
          )}
          <button
            className="public-header-mobile-toggle"
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <CloseOutlined /> : <MenuOutlined />}
          </button>
        </div>
      </div>
    </header>
  );
}
