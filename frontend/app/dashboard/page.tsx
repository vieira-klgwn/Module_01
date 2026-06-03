"use client";
import { useEffect, useState } from "react";
import { api, apiErrorMessage } from "../_lib/api";
import StatCard from "../_components/StatCard";
import Loading from "../_components/Loading";

type Stats = {
  users: number;
  extinguishers: number;
  inspections: number;
  maintenance: number;
  expired: number;
  newUsers: number;
  newInspections: number;
  newMaintenance: number;
};

export default function DashboardHome() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get("/reports/dashboard")
      .then((res) => setStats(res.data))
      .catch((e) => setError(apiErrorMessage(e)));
  }, []);

  if (error) return <p className="text-red-600">{error}</p>;
  if (!stats) return <Loading />;

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Overview</h2>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard title="Users" value={stats.users} icon="👥" hint={`${stats.newUsers} new in 7d`} />
        <StatCard title="Extinguishers" value={stats.extinguishers} icon="🧯" />
        <StatCard title="Inspections" value={stats.inspections} icon="🔍" hint={`${stats.newInspections} new in 7d`} />
        <StatCard title="Maintenance" value={stats.maintenance} icon="🔧" hint={`${stats.newMaintenance} new in 7d`} />
        <StatCard title="Expired" value={stats.expired} icon="⚠️" hint="needs attention" />
      </div>

      <div className="mt-8 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-6">
        <h3 className="font-semibold mb-2">Quick links</h3>
        <ul className="text-sm space-y-1 text-[var(--accent)]">
          <li><a href="/dashboard/extinguishers">→ Manage extinguishers</a></li>
          <li><a href="/dashboard/inspections">→ Schedule inspections</a></li>
          <li><a href="/dashboard/maintenance">→ Log maintenance</a></li>
          <li><a href="/dashboard/reports">→ Generate reports</a></li>
        </ul>
      </div>
    </div>
  );
}
