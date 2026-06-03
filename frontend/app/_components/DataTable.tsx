"use client";
import { ReactNode } from "react";
import Loading from "./Loading";

export type Column<T> = {
  header: string;
  cell: (row: T) => ReactNode;
  width?: string;
};

export type Action<T> = {
  label: string;
  onClick: (row: T) => void;
  destructive?: boolean;
};

export default function DataTable<T extends { id: number }>({
  columns,
  rows,
  loading,
  actions,
  emptyMessage = "No records found",
}: {
  columns: Column<T>[];
  rows: T[];
  loading?: boolean;
  actions?: (row: T) => Action<T>[];
  emptyMessage?: string;
}) {
  if (loading) return <Loading />;
  if (!rows.length)
    return <p className="p-6 text-center text-[var(--muted)] card">{emptyMessage}</p>;

  return (
    <div className="overflow-x-auto card">
      <table className="w-full text-sm">
        <thead className="bg-[var(--background)] text-left border-b border-[var(--border)]">
          <tr>
            {columns.map((c) => (
              <th key={c.header} style={{ width: c.width }} className="px-4 py-3 font-medium text-[var(--muted)]">
                {c.header}
              </th>
            ))}
            {actions && <th className="px-4 py-3 text-right font-medium text-[var(--muted)]">Actions</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id} className="border-t border-[var(--border)] hover:bg-[var(--background)]">
              {columns.map((c) => (
                <td key={c.header} className="px-4 py-3 text-[var(--foreground)]">{c.cell(r)}</td>
              ))}
              {actions && (
                <td className="px-4 py-3 text-right">
                  <div className="inline-flex flex-wrap gap-2 justify-end">
                    {actions(r).map((a) => (
                      <button
                        key={a.label}
                        type="button"
                        onClick={() => a.onClick(r)}
                        className={
                          a.destructive
                            ? "text-[var(--danger)] hover:underline text-sm"
                            : "text-[var(--accent)] hover:underline text-sm"
                        }
                      >
                        {a.label}
                      </button>
                    ))}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
