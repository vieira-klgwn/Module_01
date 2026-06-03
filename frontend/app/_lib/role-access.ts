// Role-based navigation and route access control
export type AppRole = "ADMIN" | "INSPECTOR" | "USER";

export const NAV_ITEMS = [
  { href: "/dashboard", label: "Dashboard", icon: "🏠", roles: ["ADMIN", "INSPECTOR", "USER"] as AppRole[] },
  { href: "/dashboard/extinguishers", label: "Extinguishers", icon: "🧯", roles: ["ADMIN", "INSPECTOR", "USER"] },
  { href: "/dashboard/inspections", label: "Inspections", icon: "🔍", roles: ["ADMIN", "INSPECTOR", "USER"] },
  { href: "/dashboard/maintenance", label: "Maintenance", icon: "🔧", roles: ["ADMIN", "INSPECTOR"] },
  { href: "/dashboard/reports", label: "Reports", icon: "📊", roles: ["ADMIN"] },
  { href: "/dashboard/notifications", label: "Notifications", icon: "📧", roles: ["ADMIN"] },
  { href: "/dashboard/users", label: "Users", icon: "👥", roles: ["ADMIN"] },
  { href: "/dashboard/profile", label: "Profile", icon: "⚙️", roles: ["ADMIN", "INSPECTOR", "USER"] },
];

export function canAccess(role: AppRole | undefined, path: string): boolean {
  if (!role) return false;
  const item = NAV_ITEMS.find((i) => path === i.href || (i.href !== "/dashboard" && path.startsWith(i.href)));
  if (!item) return true; // sub-routes like /extinguishers/5 inherit parent
  return item.roles.includes(role);
}

export function navForRole(role: AppRole | undefined) {
  if (!role) return [];
  return NAV_ITEMS.filter((i) => i.roles.includes(role));
}
