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
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ extinguisherId: 0, actionTaken: "", conditionObserved: "" });

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get("/maintenance", { params: { page, limit: meta.limit } });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } finally { setLoading(false); }
  };

  useEffect(() => {
    load(1);
    api.get("/extinguishers", { params: { limit: 100 } }).then((r) => setExtinguishers(r.data.data)).catch(() => {});
  }, []);

  const columns: Column<Maintenance>[] = [
    { header: "ID", cell: (r) => r.id, width: "60px" },
    { header: "Extinguisher", cell: (r) => r.extinguisher?.serialNumber || "—" },
    { header: "Action", cell: (r) => r.actionTaken },
    { header: "Condition", cell: (r) => r.conditionObserved },
    { header: "Date", cell: (r) => new Date(r.actionDate).toLocaleDateString() },
    { header: "Inspector", cell: (r) => r.inspector ? `${r.inspector.firstName} ${r.inspector.lastName}` : "—" },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Maintenance Records</h2>
        {canCreate && (
          <button onClick={() => setOpen(true)} className="rounded-md bg-[var(--accent)] text-white px-4 py-2 text-sm">
            Log Maintenance
          </button>
        )}
      </div>

      <DataTable columns={columns} rows={rows} loading={loading} />
      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(p) => load(p)} />

      <Modal open={open} onClose={() => setOpen(false)} title="Log Maintenance"
        footer={<>
          <button onClick={() => setOpen(false)} className="px-3 py-1 rounded-md border text-sm">Cancel</button>
          <button onClick={async () => {
            try { await api.post("/maintenance", form); setOpen(false); load(meta.page); }
            catch (e) { alert(apiErrorMessage(e)); }
          }} className="px-3 py-1 rounded-md bg-[var(--accent)] text-white text-sm">Save</button>
        </>}>
        <div className="space-y-3">
          <label className="block text-sm">Extinguisher
            <select className="mt-1 w-full rounded-md border px-3 py-2" value={form.extinguisherId}
              onChange={(e) => setForm({ ...form, extinguisherId: +e.target.value })}>
              <option value={0}>Select...</option>
              {extinguishers.map((e) => <option key={e.id} value={e.id}>{e.serialNumber}</option>)}
            </select>
          </label>
          <label className="block text-sm">Action Taken
            <textarea className="mt-1 w-full rounded-md border px-3 py-2" value={form.actionTaken}
              onChange={(e) => setForm({ ...form, actionTaken: e.target.value })} />
          </label>
          <label className="block text-sm">Condition Observed
            <textarea className="mt-1 w-full rounded-md border px-3 py-2" value={form.conditionObserved}
              onChange={(e) => setForm({ ...form, conditionObserved: e.target.value })} />
          </label>
        </div>
      </Modal>
    </div>
  );
}
