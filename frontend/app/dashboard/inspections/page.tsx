"use client";
import { useEffect, useState } from "react";
import useAuth from "../../context/AuthContext";
import { api, apiErrorMessage } from "../../_lib/api";
import DataTable, { Column } from "../../_components/DataTable";
import Modal from "../../_components/Modal";
import Pagination from "../../_components/Pagination";

type Inspection = {
  id: number;
  extinguisherId: number;
  date: string;
  time: string;
  status: string;
  extinguisher?: { serialNumber: string; location: string };
  scheduledBy?: { firstName: string; lastName: string };
};

type Extinguisher = { id: number; serialNumber: string; location: string };
type Meta = { total: number; page: number; limit: number; totalPages: number };

export default function InspectionsPage() {
  const { user } = useAuth();
  const canManage = user?.role === "ADMIN" || user?.role === "INSPECTOR";

  const [rows, setRows] = useState<Inspection[]>([]);
  const [extinguishers, setExtinguishers] = useState<Extinguisher[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ extinguisherId: 0, date: "", time: "09:00", notes: "" });

  const load = async (page = 1) => {
    setLoading(true);
    try {
      const res = await api.get("/inspections", { params: { page, limit: meta.limit } });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    load(1);
    api.get("/extinguishers", { params: { limit: 100 } }).then((r) => setExtinguishers(r.data.data)).catch(() => {});
  }, []);

  const columns: Column<Inspection>[] = [
    { header: "ID", cell: (r) => r.id, width: "60px" },
    { header: "Extinguisher", cell: (r) => r.extinguisher?.serialNumber || r.extinguisherId },
    { header: "Date", cell: (r) => new Date(r.date).toLocaleDateString() },
    { header: "Time", cell: (r) => r.time },
    { header: "Status", cell: (r) => r.status },
    { header: "Scheduled By", cell: (r) => r.scheduledBy ? `${r.scheduledBy.firstName} ${r.scheduledBy.lastName}` : "—" },
  ];

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Inspections</h2>
        <button onClick={() => setOpen(true)} className="rounded-md bg-[var(--accent)] text-white px-4 py-2 text-sm">
          Schedule Inspection
        </button>
      </div>

      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

      <DataTable columns={columns} rows={rows} loading={loading}
        actions={canManage ? (r) => [{
          label: "Cancel", destructive: true,
          onClick: async () => {
            if (!confirm("Cancel?")) return;
            await api.delete(`/inspections/${r.id}`);
            load(meta.page);
          },
        }] : undefined} />

      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(p) => load(p)} />

      <Modal open={open} onClose={() => setOpen(false)} title="Schedule Inspection"
        footer={<>
          <button onClick={() => setOpen(false)} className="px-3 py-1 rounded-md border text-sm">Cancel</button>
          <button onClick={async () => {
            try { await api.post("/inspections", form); setOpen(false); load(meta.page); }
            catch (e) { alert(apiErrorMessage(e)); }
          }} className="px-3 py-1 rounded-md bg-[var(--accent)] text-white text-sm">Schedule</button>
        </>}>
        <div className="space-y-3">
          <label className="block text-sm">Extinguisher
            <select className="mt-1 w-full rounded-md border px-3 py-2" value={form.extinguisherId}
              onChange={(e) => setForm({ ...form, extinguisherId: +e.target.value })}>
              <option value={0}>Select...</option>
              {extinguishers.map((e) => <option key={e.id} value={e.id}>{e.serialNumber} — {e.location}</option>)}
            </select>
          </label>
          <label className="block text-sm">Date
            <input type="date" className="mt-1 w-full rounded-md border px-3 py-2" value={form.date}
              onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </label>
          <label className="block text-sm">Time
            <input type="time" className="mt-1 w-full rounded-md border px-3 py-2" value={form.time}
              onChange={(e) => setForm({ ...form, time: e.target.value })} />
          </label>
        </div>
      </Modal>
    </div>
  );
}
