"use client";
import { ReactNode } from "react";

export default function StatCard({
  title, value, icon, hint,
}: { title: string; value: ReactNode; icon?: string; hint?: string }) {
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-[var(--muted)]">{title}</p>
          <p className="mt-1 text-3xl font-bold text-[var(--foreground)]">{value}</p>
          {hint && <p className="mt-1 text-xs text-[var(--muted)]">{hint}</p>}
        </div>
        {icon && (
          <span className="text-2xl bg-indigo-50 rounded-xl w-11 h-11 flex items-center justify-center">
            {icon}
          </span>
        )}
      </div>
    </div>
  );
}
