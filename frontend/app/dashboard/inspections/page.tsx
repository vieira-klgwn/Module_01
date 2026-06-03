"use client";
import { useEffect, useState } from "react";
import useAuth from "../../context/AuthContext";
import { api, apiErrorMessage } from "../../_lib/api";
import { statusBadgeClass } from "../../_lib/status-badge";
import DataTable, { Column } from "../../_components/DataTable";
import Modal from "../../_components/Modal";
import Pagination from "../../_components/Pagination";

const NEXT_STATUS: Record<string, string[]> = {
  SCHEDULED: ["IN_PROGRESS", "MISSED", "CANCELLED"],
  IN_PROGRESS: ["COMPLETED", "MISSED"],
};

export default function InspectionsPage() {
  const { user } = useAuth();
  const isInspector = user?.role === "INSPECTOR";
  const canSchedule = user?.role === "ADMIN" || user?.role === "INSPECTOR" || user?.role === "USER";

  const [rows, setRows] = useState<any[]>([]);
  const [extinguishers, setExtinguishers] = useState<any[]>([]);
  const [meta, setMeta] = useState({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [statusOpen, setStatusOpen] = useState<any>(null);
  const [form, setForm] = useState({ extinguisherId: 0, date: "", time: "09:00" });
  const [statusForm, setStatusForm] = useState({ status: "IN_PROGRESS", notes: "" });
  const [busy, setBusy] = useState(false);

  const load = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/inspections", { params: { page, limit: meta.limit } });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    load(1);
    api.get("/extinguishers", { params: { limit: 100 } })
      .then((r) => setExtinguishers(r.data.data))
      .catch(() => {});
  }, []);

  const schedule = async () => {
    if (!form.extinguisherId || !form.date) {
      setError("Please select an extinguisher and date");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.post("/inspections", form);
      setOpen(false);
      setForm({ extinguisherId: 0, date: "", time: "09:00" });
      load(meta.page);
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setBusy(false); }
  };

  const statusOptions = statusOpen ? (NEXT_STATUS[statusOpen.status] || []) : [];

  const columns: Column<any>[] = [
    { header: "Extinguisher", cell: (r) => r.extinguisher?.serialNumber || r.extinguisherId },
    { header: "Date", cell: (r) => new Date(r.date).toLocaleDateString() },
    { header: "Time", cell: (r) => r.time },
    { header: "Status", cell: (r) => <span className={statusBadgeClass(r.status)}>{r.status}</span> },
    { header: "Inspector", cell: (r) => r.inspector ? `${r.inspector.firstName} ${r.inspector.lastName}` : "—" },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4 gap-3">
        <h2 className="text-xl font-bold">Inspections</h2>
        {canSchedule && (
          <button type="button" onClick={() => setOpen(true)} className="btn-primary">Schedule Inspection</button>
        )}
      </div>

      {error && <div className="mb-3 alert-error">{error}</div>}

      <DataTable columns={columns} rows={rows} loading={loading}
        actions={isInspector ? (r) => {
          const opts = NEXT_STATUS[r.status];
          if (!opts?.length) return [];
          return [{
            label: "Update Status",
            onClick: () => {
              setStatusOpen(r);
              setStatusForm({ status: opts[0], notes: r.notes || "" });
            },
          }];
        } : undefined} />

      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(p) => load(p)} />

      <Modal open={open} onClose={() => setOpen(false)} title="Schedule Inspection"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button type="button" onClick={schedule} disabled={busy} className="btn-primary">
              {busy ? "Scheduling..." : "Schedule"}
            </button>
          </>
        }>
        <div className="space-y-3">
          <label className="block text-sm font-medium">Extinguisher
            <select className="input-field mt-1" value={form.extinguisherId}
              onChange={(e) => setForm({ ...form, extinguisherId: +e.target.value })}>
              <option value={0}>Select extinguisher...</option>
              {extinguishers.map((e) => (
                <option key={e.id} value={e.id}>{e.serialNumber} — {e.location}</option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">Date
            <input type="date" className="input-field mt-1" value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })} required />
          </label>
          <label className="block text-sm font-medium">Time
            <input type="time" className="input-field mt-1" value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })} required />
          </label>
        </div>
      </Modal>

      {statusOpen && (
        <Modal open={!!statusOpen} onClose={() => setStatusOpen(null)} title="Update Inspection Status"
          footer={
            <>
              <button type="button" onClick={() => setStatusOpen(null)} className="btn-secondary">Cancel</button>
              <button type="button" onClick={async () => {
                setBusy(true);
                try {
                  await api.patch(`/inspections/${statusOpen.id}/status`, statusForm);
                  setStatusOpen(null);
                  load(meta.page);
                } catch (e) { setError(apiErrorMessage(e)); }
                finally { setBusy(false); }
              }} disabled={busy} className="btn-primary">
                {busy ? "Saving..." : "Save"}
              </button>
            </>
          }>
          <p className="text-sm text-[var(--muted)] mb-3">Current status: <strong>{statusOpen.status}</strong></p>
          <div className="space-y-3">
            <label className="block text-sm font-medium">New status
              <select className="input-field mt-1" value={statusForm.status}
                onChange={(e) => setStatusForm({ ...statusForm, status: e.target.value })}>
                {statusOptions.map((s) => <option key={s} value={s}>{s}</option>)}
              </select>
            </label>
            <label className="block text-sm font-medium">Notes
              <textarea className="input-field mt-1 min-h-[80px]" value={statusForm.notes}
                onChange={(e) => setStatusForm({ ...statusForm, notes: e.target.value })} />
            </label>
          </div>
        </Modal>
      )}
    </div>
  );
}
