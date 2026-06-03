"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import useAuth from "../context/AuthContext";
import { api, apiErrorMessage } from "../_lib/api";
import StatCard from "../_components/StatCard";
import Loading from "../_components/Loading";
import {
  PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line,
  BarChart, Bar, XAxis, YAxis, Tooltip, Legend,
} from "recharts";

const COLORS = ["#22c55e", "#ef4444", "#6366f1", "#f59e0b", "#8b5cf6"];
const TOOLTIP_STYLE = { background: "#fff", border: "1px solid #e2e8f0", borderRadius: 8, color: "#0f172a" };

export default function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState<any>(null);
  const [charts, setCharts] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    Promise.all([
      api.get("/reports/dashboard"),
      api.get("/reports/dashboard/charts"),
    ])
      .then(([s, c]) => { setStats(s.data); setCharts(c.data); })
      .catch((e) => setError(apiErrorMessage(e)));
  }, []);

  if (error) return <div className="alert-error">{error}</div>;
  if (!stats) return <Loading label="Loading dashboard..." />;

  const isUser = user?.role === "USER";
  const isAdmin = user?.role === "ADMIN";
  const isInspector = user?.role === "INSPECTOR";

  const pieData = charts?.statusDistribution
    ? Object.entries(charts.statusDistribution)
        .filter(([, v]) => (v as number) > 0)
        .map(([name, value]) => ({ name, value: value as number }))
    : [];

  const showCharts = isAdmin || isInspector || (isUser && pieData.length > 0);
  const pieTitle = isInspector
    ? "My Inspection Status"
    : isUser
      ? "My Extinguisher Status"
      : "Extinguisher Status Distribution";

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold">
          {isUser ? "My Dashboard" : isInspector ? "Inspector Dashboard" : "Admin Dashboard"}
        </h2>
        <p className="text-[var(--muted)] text-sm mt-1">
          {isUser ? "Your assigned extinguishers and inspections" : "System overview and analytics"}
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {isAdmin && <StatCard title="Users" value={stats.users ?? 0} icon="👥" />}
        <StatCard title="Extinguishers" value={stats.extinguishers ?? stats.total ?? 0} icon="🧯" />
        <StatCard title="Active" value={stats.active ?? 0} icon="✅" />
        <StatCard title="Expired" value={stats.expired ?? 0} icon="⚠️" />
        <StatCard title="Inspections" value={stats.inspections ?? 0} icon="🔍" />
        {(isAdmin || isInspector) && <StatCard title="Maintenance" value={stats.maintenance ?? 0} icon="🔧" />}
        {isUser && stats.upcomingInspections !== undefined && (
          <StatCard title="Upcoming" value={stats.upcomingInspections} icon="📅" />
        )}
        {isInspector && charts && (
          <>
            <StatCard title="Pending" value={charts.pending ?? 0} icon="⏳" />
            <StatCard title="Completed" value={charts.completed ?? 0} icon="✔️" />
          </>
        )}
      </div>

      {showCharts && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card p-5">
            <h3 className="font-semibold mb-4">{pieTitle}</h3>
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height={260}>
                <PieChart>
                  <Pie data={pieData} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={90} label>
                    {pieData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-sm text-[var(--muted)] py-16 text-center">No data for chart yet.</p>
            )}
          </div>

          {charts?.inspectionTrends && (
            <div className="card p-5">
              <h3 className="font-semibold mb-4">{isInspector ? "My Inspection Trends" : "Inspection Trends"}</h3>
              <ResponsiveContainer width="100%" height={260}>
                <LineChart data={charts.inspectionTrends}>
                  <XAxis dataKey="label" stroke="#64748b" />
                  <YAxis stroke="#64748b" allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Line type="monotone" dataKey="count" stroke="#4f46e5" strokeWidth={2} dot={{ fill: "#4f46e5" }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}

          {charts?.maintenanceActivity && (
            <div className="card p-5 lg:col-span-2">
              <h3 className="font-semibold mb-4">{isInspector ? "My Maintenance Activity" : "Maintenance Activity"}</h3>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={charts.maintenanceActivity}>
                  <XAxis dataKey="label" stroke="#64748b" />
                  <YAxis stroke="#64748b" allowDecimals={false} />
                  <Tooltip contentStyle={TOOLTIP_STYLE} />
                  <Bar dataKey="count" fill="#8b5cf6" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      )}

      {isUser && charts?.upcomingInspections?.length > 0 && (
        <div className="card p-5">
          <h3 className="font-semibold mb-3">Upcoming Inspections</h3>
          <ul className="space-y-2 text-sm">
            {charts.upcomingInspections.map((i: any) => (
              <li key={i.id} className="flex justify-between py-2 border-b border-[var(--border)] last:border-0">
                <span>{i.extinguisher?.serialNumber}</span>
                <span className="text-[var(--muted)]">{new Date(i.date).toLocaleDateString()} {i.time}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="card p-5">
        <h3 className="font-semibold mb-2">Quick links</h3>
        <div className="flex flex-wrap gap-3 text-sm">
          <Link href="/dashboard/extinguishers" className="text-[var(--accent)] hover:underline">→ Extinguishers</Link>
          <Link href="/dashboard/inspections" className="text-[var(--accent)] hover:underline">→ Inspections</Link>
          {user?.role !== "USER" && (
            <Link href="/dashboard/maintenance" className="text-[var(--accent)] hover:underline">→ Maintenance</Link>
          )}
          {user?.role === "ADMIN" && (
            <Link href="/dashboard/reports" className="text-[var(--accent)] hover:underline">→ Reports</Link>
          )}
        </div>
      </div>
    </div>
  );
}
