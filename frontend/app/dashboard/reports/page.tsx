"use client";
import { useState } from "react";
import { api, apiErrorMessage } from "../../_lib/api";
import Loading from "../../_components/Loading";

export default function ReportsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const monthAgo = new Date(Date.now() - 30 * 86400000).toISOString().slice(0, 10);
  const [from, setFrom] = useState(monthAgo);
  const [to, setTo] = useState(today);
  const [data, setData] = useState<any>(null);
  const [inspectionStatus, setInspectionStatus] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setLoading(true); setError(null);
    try {
      const [between, status] = await Promise.all([
        api.get("/reports/between", { params: { from, to } }),
        api.get("/reports/inspection-status"),
      ]);
      setData(between.data);
      setInspectionStatus(status.data);
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  const downloadPdf = async () => {
    try {
      const res = await api.get("/reports/pdf", { params: { from, to }, responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url; a.download = `report-${from}-to-${to}.pdf`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { alert(apiErrorMessage(e)); }
  };

  const downloadCsv = async () => {
    try {
      const res = await api.get("/reports/csv", { params: { from, to }, responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a");
      a.href = url; a.download = `report-${from}-to-${to}.csv`; a.click();
      URL.revokeObjectURL(url);
    } catch (e) { alert(apiErrorMessage(e)); }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Reports</h2>

      <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-4 mb-4 flex flex-wrap gap-3 items-end">
        <label className="block">
          <span className="text-sm font-medium">From</span>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)}
            className="mt-1 rounded-md border px-3 py-2 text-sm block" />
        </label>
        <label className="block">
          <span className="text-sm font-medium">To</span>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)}
            className="mt-1 rounded-md border px-3 py-2 text-sm block" />
        </label>
        <button onClick={generate} className="rounded-md bg-[var(--accent)] text-white px-4 py-2 text-sm">Generate</button>
        <button onClick={downloadPdf} className="rounded-md border px-4 py-2 text-sm">Download PDF</button>
        <button onClick={downloadCsv} className="rounded-md border px-4 py-2 text-sm">Download CSV</button>
      </div>

      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}
      {loading && <Loading />}

      {inspectionStatus && (
        <div className="rounded-xl bg-[var(--surface)] border p-4 mb-4">
          <h3 className="font-semibold mb-2">Inspection Status</h3>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm">
            {Object.entries(inspectionStatus.byStatus).map(([k, v]) => (
              <div key={k} className="rounded-md bg-white border p-2">
                <p className="text-[var(--muted)]">{k}</p>
                <p className="text-lg font-bold">{v as number}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {data && (
        <div className="space-y-6">
          <div className="rounded-xl bg-[var(--surface)] border p-4">
            <p className="text-sm text-[var(--muted)]">Period: {new Date(data.from).toDateString()} → {new Date(data.to).toDateString()}</p>
            <p className="mt-2">Extinguishers: {data.extinguishers?.length || 0} | Inspections: {data.inspections?.length || 0} | Maintenance: {data.maintenance?.length || 0}</p>
          </div>

          <ReportSection title={`Extinguishers (${data.extinguishers?.length || 0})`}>
            {(data.extinguishers || []).map((e: any) => (
              <li key={e.id} className="rounded-md bg-white border p-3 text-sm">
                {e.serialNumber} — {e.location} — {e.status}
              </li>
            ))}
          </ReportSection>

          <ReportSection title={`Inspections (${data.inspections?.length || 0})`}>
            {(data.inspections || []).map((i: any) => (
              <li key={i.id} className="rounded-md bg-white border p-3 text-sm">
                #{i.id} — {i.status} — {new Date(i.date).toLocaleDateString()} {i.time}
              </li>
            ))}
          </ReportSection>

          <ReportSection title={`Maintenance (${data.maintenance?.length || 0})`}>
            {(data.maintenance || []).map((m: any) => (
              <li key={m.id} className="rounded-md bg-white border p-3 text-sm">
                {m.actionTaken} — {new Date(m.actionDate).toLocaleDateString()}
              </li>
            ))}
          </ReportSection>
        </div>
      )}
    </div>
  );
}

function ReportSection({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <h3 className="font-semibold mb-2">{title}</h3>
      <ul className="space-y-2">{children}</ul>
    </div>
  );
}
