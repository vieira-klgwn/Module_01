"use client";
import { useState } from "react";
import { api, apiErrorMessage } from "../../_lib/api";
import Loading from "../../_components/Loading";

function monthRange(year: number, month: number) {
  const from = `${year}-${String(month).padStart(2, "0")}-01`;
  const lastDay = new Date(year, month, 0).getDate();
  const to = `${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}`;
  return { from, to };
}

export default function ReportsPage() {
  const today = new Date().toISOString().slice(0, 10);
  const [tab, setTab] = useState<"daily" | "monthly" | "yearly" | "range">("daily");
  const [date, setDate] = useState(today);
  const [year, setYear] = useState(new Date().getFullYear());
  const [month, setMonth] = useState(new Date().getMonth() + 1);
  const [from, setFrom] = useState(today.slice(0, 8) + "01");
  const [to, setTo] = useState(today);
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const exportRange = () => {
    if (tab === "daily") return { from: date, to: date, type: "daily" };
    if (tab === "monthly") {
      const r = monthRange(year, month);
      return { from: r.from, to: r.to, type: "monthly" };
    }
    if (tab === "yearly") return { from: `${year}-01-01`, to: `${year}-12-31`, type: "yearly" };
    return { from, to, type: "range" };
  };

  const generate = async () => {
    setLoading(true); setError(null);
    try {
      let res;
      if (tab === "daily") res = await api.get("/reports/stock/daily", { params: { date } });
      else if (tab === "monthly") res = await api.get("/reports/stock/monthly", { params: { year, month } });
      else if (tab === "yearly") res = await api.get("/reports/stock/yearly", { params: { year } });
      else res = await api.get("/reports/between", { params: { from, to } });
      setData(res.data);
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  const downloadPdf = async () => {
    try {
      const { from: f, to: t, type } = exportRange();
      const res = await api.get("/reports/pdf", { params: { from: f, to: t, type }, responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a"); a.href = url; a.download = `stock-report-${tab}.pdf`; a.click();
    } catch (e) { setError(apiErrorMessage(e)); }
  };

  const downloadCsv = async () => {
    try {
      const { from: f, to: t, type } = exportRange();
      const res = await api.get("/reports/csv", { params: { from: f, to: t, type }, responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      const a = document.createElement("a"); a.href = url; a.download = `stock-report-${tab}.csv`; a.click();
    } catch (e) { setError(apiErrorMessage(e)); }
  };

  const stock = data?.stock || data;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold">Stock Reports</h2>
      <p className="text-sm text-[var(--muted)]">
        Stock = extinguishers registered on or before the report date, grouped by current status.
      </p>

      <div className="flex flex-wrap gap-2">
        {(["daily", "monthly", "yearly", "range"] as const).map((t) => (
          <button key={t} type="button" onClick={() => setTab(t)}
            className={`rounded-lg px-4 py-2 text-sm capitalize ${tab === t ? "btn-primary" : "btn-secondary"}`}>
            {t}
          </button>
        ))}
      </div>

      <div className="card p-4 flex flex-wrap gap-3 items-end">
        {tab === "daily" && (
          <label className="block text-sm font-medium">Date
            <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input-field mt-1" />
          </label>
        )}
        {tab === "monthly" && (
          <>
            <label className="block text-sm font-medium">Year
              <input type="number" value={year} onChange={(e) => setYear(+e.target.value)} className="input-field mt-1 w-24" />
            </label>
            <label className="block text-sm font-medium">Month
              <input type="number" min={1} max={12} value={month} onChange={(e) => setMonth(+e.target.value)} className="input-field mt-1 w-20" />
            </label>
          </>
        )}
        {tab === "yearly" && (
          <label className="block text-sm font-medium">Year
            <input type="number" value={year} onChange={(e) => setYear(+e.target.value)} className="input-field mt-1 w-24" />
          </label>
        )}
        {tab === "range" && (
          <>
            <label className="block text-sm font-medium">From
              <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} className="input-field mt-1" />
            </label>
            <label className="block text-sm font-medium">To
              <input type="date" value={to} onChange={(e) => setTo(e.target.value)} className="input-field mt-1" />
            </label>
          </>
        )}
        <button type="button" onClick={generate} className="btn-primary">Generate</button>
        <button type="button" onClick={downloadPdf} className="btn-secondary">PDF</button>
        <button type="button" onClick={downloadCsv} className="btn-secondary">CSV</button>
      </div>

      {error && <div className="alert-error">{error}</div>}
      {loading && <Loading />}

      {stock && (
        <>
          {data?.periodLabel && (
            <p className="text-sm text-[var(--muted)]">Report period: <strong>{data.periodLabel}</strong></p>
          )}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {[
              ["Total", stock.total], ["Active", stock.active], ["Expired", stock.expired],
              ["Under Inspection", stock.underInspection], ["Maint. Required", stock.maintenanceRequired], ["Serviced", stock.serviced],
            ].map(([label, val]) => (
              <div key={label as string} className="card p-4 text-center">
                <p className="text-xs text-[var(--muted)]">{label}</p>
                <p className="text-2xl font-bold mt-1">{val as number}</p>
              </div>
            ))}
          </div>
          {(data.registeredToday !== undefined || data.registeredInMonth !== undefined || data.registeredInYear !== undefined) && (
            <div className="card p-4 text-sm text-[var(--muted)]">
              {data.registeredToday !== undefined && <p>Registered on this day: <strong>{data.registeredToday}</strong></p>}
              {data.registeredInMonth !== undefined && <p>Registered in month: <strong>{data.registeredInMonth}</strong></p>}
              {data.registeredInYear !== undefined && <p>Registered in year: <strong>{data.registeredInYear}</strong></p>}
            </div>
          )}
        </>
      )}
    </div>
  );
}
