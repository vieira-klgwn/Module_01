"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useAuth from "../../context/AuthContext";
import { api, apiErrorMessage } from "../../_lib/api";
import { statusBadgeClass } from "../../_lib/status-badge";
import DataTable, { Column, Action } from "../../_components/DataTable";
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
  user?: { firstName: string; lastName: string };
};

type Meta = { total: number; page: number; limit: number; totalPages: number };

const EMPTY = {
  serialNumber: "", location: "", type: "WATER", size: "2.5 lbs.",
  status: "ACTIVE", installationDate: "", expiryDate: "",
};

const STATUSES = ["ACTIVE", "EXPIRED", "UNDER_INSPECTION", "MAINTENANCE_REQUIRED", "SERVICED"];
const TYPES = ["WATER", "FOAM", "DRY_CHEMICAL", "CO2"];
const SIZES = ["2.5 lbs.", "5 lbs.", "9 lbs.", "12 lbs."];

export default function ExtinguishersPage() {
  const router = useRouter();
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
  const [submitting, setSubmitting] = useState(false);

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
    setSubmitting(true);
    setError(null);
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
    finally { setSubmitting(false); }
  };

  const columns: Column<Extinguisher>[] = [
    {
      header: "Serial",
      cell: (r) => (
        <Link href={`/dashboard/extinguishers/${r.id}`} className="font-medium text-[var(--accent)] hover:underline">
          {r.serialNumber}
        </Link>
      ),
    },
    { header: "Location", cell: (r) => r.location },
    { header: "Type", cell: (r) => r.type },
    { header: "Size", cell: (r) => r.size },
    {
      header: "Status",
      cell: (r) => <span className={statusBadgeClass(r.status)}>{r.status}</span>,
    },
    {
      header: "Assigned",
      cell: (r) => (r.user ? `${r.user.firstName} ${r.user.lastName}` : "—"),
    },
    { header: "Expiry", cell: (r) => (r.expiryDate ? new Date(r.expiryDate).toLocaleDateString() : "—") },
  ];

  const allActions = (r: Extinguisher): Action<Extinguisher>[] => {
    const acts: Action<Extinguisher>[] = [{ label: "View", onClick: () => router.push(`/dashboard/extinguishers/${r.id}`) }];
    if (isAdmin) {
      acts.push(
        {
          label: "Edit",
          onClick: () => {
            setEditing(r);
            setForm({
              serialNumber: r.serialNumber, location: r.location, type: r.type, size: r.size,
              status: r.status, installationDate: r.installationDate?.slice(0, 10) || "",
              expiryDate: r.expiryDate?.slice(0, 10) || "",
            });
            setOpen(true);
          },
        },
        {
          label: "Delete",
          onClick: async () => {
            if (!confirm(`Delete extinguisher ${r.serialNumber}?`)) return;
            try {
              await api.delete(`/extinguishers/${r.id}`);
              load(meta.page, search);
            } catch (e) { setError(apiErrorMessage(e)); }
          },
          destructive: true,
        },
      );
    }
    return acts;
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-3">
        <h2 className="text-xl font-bold">Fire Extinguishers</h2>
        {isAdmin && (
          <button type="button" onClick={() => { setEditing(null); setForm(EMPTY); setOpen(true); }} className="btn-primary">
            + New Extinguisher
          </button>
        )}
      </div>

      <div className="mb-3 flex gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search serial or location..."
          className="input-field flex-1" onKeyDown={(e) => e.key === "Enter" && load(1, search)} />
        <button type="button" onClick={() => load(1, search)} className="btn-secondary">Search</button>
      </div>

      {error && <div className="mb-3 alert-error">{error}</div>}

      <DataTable columns={columns} rows={rows} loading={loading} actions={allActions} />
      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(p) => load(p, search)} />

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit Extinguisher" : "New Extinguisher"}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button type="button" onClick={submit} disabled={submitting} className="btn-primary">
              {submitting ? "Saving..." : "Save"}
            </button>
          </>
        }>
        <div className="space-y-3">
          <label className="block text-sm font-medium">Serial number
            <input value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} required className="input-field mt-1" />
          </label>
          <label className="block text-sm font-medium">Location
            <input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} required className="input-field mt-1" />
          </label>
          <label className="block text-sm font-medium">Type
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })} className="input-field mt-1">
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Size
            <select value={form.size} onChange={(e) => setForm({ ...form, size: e.target.value })} className="input-field mt-1">
              {SIZES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Status
            <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })} className="input-field mt-1">
              {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </label>
          <label className="block text-sm font-medium">Installation date
            <input type="date" value={form.installationDate} onChange={(e) => setForm({ ...form, installationDate: e.target.value })} className="input-field mt-1" />
          </label>
          <label className="block text-sm font-medium">Expiry date
            <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="input-field mt-1" />
          </label>
        </div>
      </Modal>
    </div>
  );
}
