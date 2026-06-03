"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import useAuth from "../context/AuthContext";
import { navForRole } from "../_lib/role-access";

export default function Sidebar() {
  const path = usePathname();
  const { user } = useAuth();
  const items = navForRole(user?.role);

  return (
    <aside className="hidden md:flex w-64 shrink-0 flex-col card m-4 ml-0 rounded-r-xl min-h-[calc(100vh-2rem)] border-l-0">
      <div className="px-5 py-6 border-b border-[var(--border)]">
        <p className="font-bold text-xl text-[var(--accent)]">FEMS</p>
        <p className="text-xs text-[var(--muted)] mt-1">Fire Extinguisher Management</p>
        {user && (
          <span className="inline-block mt-2 text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 font-medium">
            {user.role}
          </span>
        )}
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 text-sm">
        {items.map((i) => {
          const active = path === i.href || (i.href !== "/dashboard" && path?.startsWith(i.href));
          return (
            <Link
              key={i.href}
              href={i.href}
              className={
                "flex items-center gap-3 rounded-lg px-3 py-2.5 transition-all " +
                (active
                  ? "bg-[var(--accent)] text-white shadow-sm"
                  : "text-[var(--muted)] hover:bg-[var(--background)] hover:text-[var(--foreground)]")
              }
            >
              <span>{i.icon}</span>
              <span>{i.label}</span>
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
