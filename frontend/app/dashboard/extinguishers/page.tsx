"use client";
import { useEffect, useState } from "react";
import useAuth from "../../context/AuthContext";
import { api, apiErrorMessage } from "../../_lib/api";
import DataTable, { Column } from "../../_components/DataTable";
import Modal from "../../_components/Modal";
import Pagination from "../../_components/Pagination";

type Extinguisher = {
  id: number;
  serialNumber: string;
  location: string;
  type: string;
  size: string;
  status: string;
  installationDate?: string;
  expiryDate?: string;
  createdAt: string;
};

type Meta = { total: number; page: number; limit: number; totalPages: number };

const EMPTY = {
  serialNumber: "", location: "", type: "CO2", size: "5kg",
  status: "ACTIVE", installationDate: "", expiryDate: "",
};

const STATUSES = ["ACTIVE", "EXPIRED", "UNDER_INSPECTION", "MAINTENANCE_REQUIRED", "SERVICED"];

export default function ExtinguishersPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  const [rows, setRows] = useState<Extinguisher[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Extinguisher | null>(null);
  const [form, setForm] = useState(EMPTY);

  const load = async (page = meta.page, q = search) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/extinguishers", { params: { page, limit: meta.limit, search: q || undefined } });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(1, ""); /* eslint-disable-next-line */ }, []);

  const submit = async () => {
    try {
      const payload = {
        ...form,
        installationDate: form.installationDate || undefined,
        expiryDate: form.expiryDate || undefined,
      };
      if (editing) await api.put(`/extinguishers/${editing.id}`, payload);
      else await api.post("/extinguishers", payload);
      setOpen(false);
      load(meta.page, search);
    } catch (e) { setError(apiErrorMessage(e)); }
  };

  const columns: Column<Extinguisher>[] = [
    { header: "Serial", cell: (r) => <span className="font-medium">{r.serialNumber}</span> },
    { header: "Location", cell: (r) => r.location },
    { header: "Type", cell: (r) => r.type },
    { header: "Size", cell: (r) => r.size },
    { header: "Status", cell: (r) => (
      <span className={"rounded-full px-2 py-0.5 text-xs " +
        (r.status === "ACTIVE" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700")}>{r.status}</span>
    )},
    { header: "Expiry", cell: (r) => r.expiryDate ? new Date(r.expiryDate).toLocaleDateString() : "—" },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Fire Extinguishers</h2>
        {isAdmin && (
          <button onClick={() => { setEditing(null); setForm(EMPTY); setOpen(true); }}
            className="rounded-md bg-[var(--accent)] text-white px-4 py-2 text-sm">+ New Extinguisher</button>
        )}
      </div>

      <div className="mb-3 flex gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search..."
          className="flex-1 rounded-md border px-3 py-2 text-sm" />
        <button onClick={() => load(1, search)} className="rounded-md border px-3 py-2 text-sm">Search</button>
      </div>

      {error && <p className="text-red-600 text-sm mb-3">{error}</p>}

      <DataTable columns={columns} rows={rows} loading={loading}
        actions={isAdmin ? (r) => [
          { label: "Edit", onClick: () => { setEditing(r); setForm({
            serialNumber: r.serialNumber, location: r.location, type: r.type, size: r.size,
            status: r.status, installationDate: r.installationDate?.slice(0,10) || "",
            expiryDate: r.expiryDate?.slice(0,10) || "",
          }); setOpen(true); }},
          { label: "Delete", onClick: async () => {
            if (!confirm("Delete?")) return;
            await api.delete(`/extinguishers/${r.id}`); load(meta.page, search);
          }, destructive: true },
        ] : undefined} />

      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(p) => load(p, search)} />

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit" : "New Extinguisher"}
        footer={<>
          <button onClick={() => setOpen(false)} className="px-3 py-1 rounded-md border text-sm">Cancel</button>
          <button onClick={submit} className="px-3 py-1 rounded-md bg-[var(--accent)] text-white text-sm">Save</button>
        </>}>
        <div className="space-y-3">
          {(["serialNumber", "location", "type", "size"] as const).map((f) => (
            <label key={f} className="block text-sm capitalize">{f.replace(/([A-Z])/g, " $1")}
              <input value={(form as any)[f]} onChange={(e) => setForm({ ...form, [f]: e.target.value })}
                className="mt-1 w-full rounded-md border px-3 py-2" />
            </label>
          ))}
          <label className="block text-sm">Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}
              className="mt-1 w-full rounded-md border px-3 py-2">
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="block text-sm">Installation Date
            <input type="date" value={form.installationDate} onChange={(e) => setForm({ ...form, installationDate: e.target.value })}
              className="mt-1 w-full rounded-md border px-3 py-2" />
          </label>
          <label className="block text-sm">Expiry Date
            <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })}
              className="mt-1 w-full rounded-md border px-3 py-2" />
          </label>
        </div>
      </Modal>
    </div>
  );
}
