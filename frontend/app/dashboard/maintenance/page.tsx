"use client";
import { useEffect, useState } from "react";
import useAuth from "../../context/AuthContext";
import { api, apiErrorMessage } from "../../_lib/api";
import DataTable, { Column } from "../../_components/DataTable";
import Modal from "../../_components/Modal";
import Pagination from "../../_components/Pagination";

type Maintenance = {
  id: number;
  actionTaken: string;
  actionDate: string;
  conditionObserved: string;
  extinguisher?: { serialNumber: string };
  inspector?: { firstName: string; lastName: string };
};

type Extinguisher = { id: number; serialNumber: string; location: string };
type Meta = { total: number; page: number; limit: number; totalPages: number };

export default function MaintenancePage() {
  const { user } = useAuth();
  const canCreate = user?.role === "ADMIN" || user?.role === "INSPECTOR";

  const [rows, setRows] = useState<Maintenance[]>([]);
  const [extinguishers, setExtinguishers] = useState<Extinguisher[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ extinguisherId: 0, actionTaken: "", conditionObserved: "" });
  const [busy, setBusy] = useState(false);

  const load = async (page = 1) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/maintenance", { params: { page, limit: meta.limit } });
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

  const submit = async () => {
    if (!user || !form.extinguisherId || !form.actionTaken.trim() || !form.conditionObserved.trim()) {
      setError("Please fill all required fields");
      return;
    }
    setBusy(true);
    setError(null);
    try {
      await api.post("/maintenance", {
        extinguisherId: form.extinguisherId,
        inspectorId: user.userId,
        actionTaken: form.actionTaken,
        conditionObserved: form.conditionObserved,
      });
      setOpen(false);
      setForm({ extinguisherId: 0, actionTaken: "", conditionObserved: "" });
      load(meta.page);
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setBusy(false); }
  };

  const columns: Column<Maintenance>[] = [
    { header: "ID", cell: (r) => r.id, width: "60px" },
    { header: "Extinguisher", cell: (r) => r.extinguisher?.serialNumber || "—" },
    { header: "Action", cell: (r) => r.actionTaken },
    { header: "Condition", cell: (r) => r.conditionObserved },
    { header: "Date", cell: (r) => new Date(r.actionDate).toLocaleDateString() },
    { header: "Inspector", cell: (r) => (r.inspector ? `${r.inspector.firstName} ${r.inspector.lastName}` : "—") },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4 gap-3">
        <h2 className="text-xl font-bold">Maintenance Records</h2>
        {canCreate && (
          <button type="button" onClick={() => setOpen(true)} className="btn-primary">Log Maintenance</button>
        )}
      </div>

      {error && <div className="mb-3 alert-error">{error}</div>}

      <DataTable columns={columns} rows={rows} loading={loading} />
      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(p) => load(p)} />

      <Modal open={open} onClose={() => setOpen(false)} title="Log Maintenance"
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button type="button" onClick={submit} disabled={busy} className="btn-primary">
              {busy ? "Saving..." : "Save"}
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
          <label className="block text-sm font-medium">Action taken
            <textarea className="input-field mt-1 min-h-[72px]" value={form.actionTaken}
              onChange={(e) => setForm({ ...form, actionTaken: e.target.value })} required />
          </label>
          <label className="block text-sm font-medium">Condition observed
            <textarea className="input-field mt-1 min-h-[72px]" value={form.conditionObserved}
              onChange={(e) => setForm({ ...form, conditionObserved: e.target.value })} required />
          </label>
        </div>
      </Modal>
    </div>
  );
}
