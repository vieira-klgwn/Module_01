"use client";
import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import useAuth from "../context/AuthContext";
import { navForRole } from "../_lib/role-access";

export default function Navbar() {
  const { user, logout } = useAuth();
  const path = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const items = navForRole(user?.role);

  return (
    <header className="sticky top-0 z-20 card border-b border-[var(--border)] px-4 py-3 mx-4 mt-4 rounded-lg">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            type="button"
            className="md:hidden btn-secondary p-2"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label="Toggle navigation menu"
            aria-expanded={menuOpen}
          >
            ☰
          </button>
          <h1 className="font-semibold text-sm md:text-base text-[var(--foreground)]">
            Welcome{user ? `, ${user.email.split("@")[0]}` : ""}
          </h1>
        </div>
        <div className="flex items-center gap-3 text-sm">
          {user && (
            <span className="hidden sm:inline rounded-full bg-indigo-50 px-3 py-1 text-indigo-700 font-medium">
              {user.role}
            </span>
          )}
          <button type="button" onClick={logout} className="btn-secondary">
            Logout
          </button>
        </div>
      </div>

      {menuOpen && (
        <nav className="mt-3 pt-3 border-t border-[var(--border)] md:hidden space-y-1">
          {items.map((i) => {
            const active = path === i.href || (i.href !== "/dashboard" && path?.startsWith(i.href));
            return (
              <Link
                key={i.href}
                href={i.href}
                onClick={() => setMenuOpen(false)}
                className={
                  "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm " +
                  (active ? "bg-[var(--accent)] text-white" : "text-[var(--muted)] hover:bg-[var(--background)]")
                }
              >
                <span>{i.icon}</span>
                <span>{i.label}</span>
              </Link>
            );
          })}
        </nav>
      )}
    </header>
  );
}
