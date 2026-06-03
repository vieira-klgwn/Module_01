"use client";
// ============================================================================
// EXTINGUISHERS PAGE — COPY THIS FILE to spin up a NEW CRUD page during the exam.
// ============================================================================
// What to change when adapting (e.g. to Rooms / Cars / Books):
//   1) endpoint URL          /products          ->  /rooms
//   2) Item type              Product           ->  Room
//   3) form fields            name/price        ->  number/floor
//   4) table columns
// Everything else (list, add, edit, delete, modal, pagination, search) stays.
// ============================================================================
import { useEffect, useState } from "react";
import useAuth from "../../context/AuthContext";
import { api, apiErrorMessage } from "../../_lib/api";
import DataTable, { Column } from "../../_components/DataTable";
import Modal from "../../_components/Modal";
import Pagination from "../../_components/Pagination";

type Refill = {
  id: number;
  price: number;
  refillDate?: string;
  expiryDate?: string;
  extinguisherId?: number;
};


type Extinguisher = {
  id: number;
  serial_number: string;
  description?: string;
  price: number;
  quantity: number;
  status: string;
  createdAt: string;
  purchaseDate?: string;
  expiryDate?: string;
  customerId?: number;
};



type Meta = { total: number; page: number; limit: number; totalPages: number };

const EMPTY: Omit<Refill, "id" | "createdAt"> = {
  price: 0,
  refillDate: undefined,
  expiryDate: undefined,
  extinguisherId: undefined,
};




export default function RefillsPage() {
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";

  // ---- state ---------------------------------------------------------
  const [rows, setRows] = useState<Refill[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);

  // form / modal state
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Refill | null>(null);
  const [form, setForm] = useState<typeof EMPTY>(EMPTY);

  const [extinguishers, setExtinguishers] = useState<Extinguisher[]>([]);

  // ---- fetch ---------------------------------------------------------
  const load = async (page = meta.page, q = search) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/refills", { params: { page, limit: meta.limit, search: q || undefined } });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  // ---- fetch extinguishers ---------------------------------------------------------
  const loadExtinguishers = async (page = meta.page, q = search) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/extinguishers", { 
        params: {
        page: 1,
        limit: 1000,
      }, });
      setExtinguishers(res.data.data);
    } catch (e) {
      setError(apiErrorMessage(e));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load(1, ""); /* initial */ /* eslint-disable-next-line */
    loadExtinguishers(); /* initial */ /* eslint-disable-next-line */
  }, []);

  // ---- create / update ----------------------------------------------
  const openAdd = () => { setEditing(null); setForm(EMPTY); setOpen(true); };
  const openEdit = (p: Refill) => {
    setEditing(p);
    setForm({
      price: p.price,
      refillDate: p.refillDate,
      expiryDate: p.expiryDate,
      extinguisherId: p.extinguisherId,
    });
    setOpen(true);
  };

  const submit = async () => {
    try {
      const payload = {
      ...form,
      expiryDate: form.expiryDate
        ? new Date(form.expiryDate).toISOString()
        : undefined,
    };

    if (editing) {
      await api.put(`/refills/${editing.id}`, payload);
    } else {
      await api.post("/refills", payload);
    }

    setOpen(false);
    load(meta.page, search);
    } catch (e) {
      setError(apiErrorMessage(e));
    }
  };

  const remove = async (p: Refill) => {
    if (!confirm(`Delete "${p.id}"?`)) return;
    try {
      await api.delete(`/refills/${p.id}`);
      load(meta.page, search);
    } catch (e) {
      setError(apiErrorMessage(e));
    }
  };

  // ---- table config -------------------------------------------------
  const columns: Column<Refill>[] = [
    { header: "ID", cell: (r) => r.id, width: "70px" },
    { header: "Serial Number", cell: (r) => <span className="font-medium">{r.id}</span> },
    { header: "Price", cell: (r) => r.price.toLocaleString() },
    { header: "Refill Date", cell: (r) => r.refillDate && new Date(r.refillDate).toLocaleDateString() },
    { header: "Expiry Date", cell: (r) => r.expiryDate && new Date(r.expiryDate).toLocaleDateString() },
    { header: "Extinguisher ID", cell: (r) => r.extinguisherId },
  ];

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-3">
        <h2 className="text-xl font-bold">Refills</h2>
        {isAdmin && (
          <button onClick={openAdd} className="rounded-md bg-[var(--accent)] text-white px-4 py-2 text-sm">
            + New refill
          </button>
        )}
      </div>

      {/* SEARCH BAR */}
      <div className="mb-3 flex gap-2">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search..."
          className="flex-1 rounded-md border border-[var(--border)] bg-white px-3 py-2 text-sm"
        />
        <button
          onClick={() => load(1, search)}
          className="rounded-md border border-[var(--border)] px-3 py-2 text-sm bg-white"
        >
          Search
        </button>
      </div>

      {error && <p className="mb-3 text-red-600 text-sm">{error}</p>}

      <DataTable
        columns={columns}
        rows={rows}
        loading={loading}
        actions={
          isAdmin
            ? (r) => [
              { label: "Edit", onClick: () => openEdit(r) },
              { label: "Delete", onClick: () => remove(r), destructive: true },
            ]
            : undefined
        }
      />

      <Pagination
        page={meta.page}
        totalPages={meta.totalPages}
        onChange={(p) => load(p, search)}
      />

      {/* ADD / EDIT MODAL */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={editing ? "Edit refill" : "New refill"}
        footer={
          <>
            <button onClick={() => setOpen(false)} className="px-3 py-1 rounded-md border border-[var(--border)] text-sm">Cancel</button>
            <button onClick={submit} className="px-3 py-1 rounded-md bg-[var(--accent)] text-white text-sm">Save</button>
          </>
        }
      >
        <div className="space-y-3">


          <div className="grid grid-cols-2 gap-3">
            <Field label="Price">
              <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} className="input" />
            </Field>
            <Field label="Expiry Date">
              <input type="date" value={form.expiryDate} onChange={(e) => setForm({ ...form, expiryDate: e.target.value })} className="input" />
            </Field>
            <Field label="Extinguisher">
              <select
                value={form.extinguisherId ?? ""}
                onChange={(e) =>
                  setForm({
                    ...form,
                    extinguisherId: Number(e.target.value),
                  })
                }
                className="input"
              >
                <option value="">Select extinguisher</option>

                {extinguishers.map((u) => (
                  <option key={u.id} value={u.id}>
                    {u.serial_number} (ID: {u.id})
                  </option>
                ))}
              </select>
            </Field>
          </div>

        </div>

        <style jsx>{`
.input {
  width: 100%;
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 10px 12px;
  font-size: 14px;
  outline: none;
  background: white;
  transition: all 0.2s ease;
}

.input:focus {
  border-color: var(--accent);
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.15);
}
        `}</style>
      </Modal>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <div className="mt-1">{children}</div>
    </label>
  );
}
