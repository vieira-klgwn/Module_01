"use client";
import { ReactNode } from "react";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[var(--background)]">
      <div className="w-full max-w-md card p-8">
        <div className="mb-6 text-center">
          <p className="text-2xl font-bold text-[var(--accent)]">FEMS</p>
          <p className="text-xs text-[var(--muted)] mt-1">Fire Extinguisher Management System</p>
        </div>
        {children}
      </div>
    </div>
  );
}
