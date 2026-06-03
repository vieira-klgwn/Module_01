"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import useAuth from "../../context/AuthContext";
import { api, apiErrorMessage } from "../../_lib/api";
import DataTable, { Column } from "../../_components/DataTable";
import Modal from "../../_components/Modal";
import Pagination from "../../_components/Pagination";
import PasswordInput from "../../_components/PasswordInput";
import PhoneInput from "../../_components/PhoneInput";
import { isValidRwandaPhone } from "../../_lib/rwanda-phone";

type U = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role: "ADMIN" | "INSPECTOR" | "USER";
  createdAt: string;
};

type Meta = { total: number; page: number; limit: number; totalPages: number };

export default function UsersPage() {
  const { user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (user && user.role !== "ADMIN") router.replace("/dashboard");
  }, [user, router]);

  const [rows, setRows] = useState<U[]>([]);
  const [meta, setMeta] = useState<Meta>({ total: 0, page: 1, limit: 10, totalPages: 0 });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<U | null>(null);
  const [form, setForm] = useState({
    email: "", firstName: "", lastName: "", phoneNumber: "", password: "",
    role: "USER" as "ADMIN" | "INSPECTOR" | "USER",
  });
  const [submitting, setSubmitting] = useState(false);

  const load = async (page = meta.page, q = search) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get("/users", { params: { page, limit: meta.limit, search: q || undefined } });
      setRows(res.data.data);
      setMeta(res.data.meta);
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  useEffect(() => { if (user?.role === "ADMIN") load(1, ""); /* eslint-disable-next-line */ }, [user?.role]);

  const openAdd = () => {
    setEditing(null);
    setForm({ email: "", firstName: "", lastName: "", phoneNumber: "", password: "", role: "USER" });
    setOpen(true);
  };

  const openEdit = (u: U) => {
    setEditing(u);
    setForm({
      email: u.email, firstName: u.firstName, lastName: u.lastName,
      phoneNumber: u.phoneNumber || "", password: "", role: u.role,
    });
    setOpen(true);
  };

  const submit = async () => {
    if (form.phoneNumber && !isValidRwandaPhone(form.phoneNumber)) {
      setError("Phone must be a valid Rwanda number (+25078/79/72/73XXXXXXX)");
      return;
    }
    setSubmitting(true);
    setError(null);
    try {
      const payload: Record<string, unknown> = { ...form };
      if (editing && !payload.password) delete payload.password;
      if (editing) await api.put(`/users/${editing.id}`, payload);
      else await api.post("/users", payload);
      setOpen(false);
      load(meta.page, search);
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setSubmitting(false); }
  };

  const remove = async (u: U) => {
    if (!confirm(`Delete ${u.email}?`)) return;
    try {
      await api.delete(`/users/${u.id}`);
      load(meta.page, search);
    } catch (e) { setError(apiErrorMessage(e)); }
  };

  const columns: Column<U>[] = [
    { header: "ID", cell: (r) => r.id, width: "70px" },
    { header: "Name", cell: (r) => `${r.firstName} ${r.lastName}` },
    { header: "Email", cell: (r) => r.email },
    { header: "Phone", cell: (r) => r.phoneNumber || "—" },
    {
      header: "Role",
      cell: (r) => (
        <span className={r.role === "ADMIN" ? "badge badge-blue" : "badge badge-slate"}>{r.role}</span>
      ),
    },
    { header: "Created", cell: (r) => new Date(r.createdAt).toLocaleDateString() },
  ];

  if (user?.role !== "ADMIN") return null;

  return (
    <div>
      <div className="flex items-center justify-between mb-4 gap-3">
        <h2 className="text-xl font-bold">Users</h2>
        <button type="button" onClick={openAdd} className="btn-primary">+ New user</button>
      </div>

      <div className="mb-3 flex gap-2">
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by name or email..."
          className="input-field flex-1" onKeyDown={(e) => e.key === "Enter" && load(1, search)} />
        <button type="button" onClick={() => load(1, search)} className="btn-secondary">Search</button>
      </div>

      {error && <div className="mb-3 alert-error">{error}</div>}

      <DataTable columns={columns} rows={rows} loading={loading}
        actions={(r) => [
          { label: "Edit", onClick: () => openEdit(r) },
          { label: "Delete", onClick: () => remove(r), destructive: true },
        ]} />

      <Pagination page={meta.page} totalPages={meta.totalPages} onChange={(p) => load(p, search)} />

      <Modal open={open} onClose={() => setOpen(false)} title={editing ? "Edit user" : "New user"}
        footer={
          <>
            <button type="button" onClick={() => setOpen(false)} className="btn-secondary">Cancel</button>
            <button type="button" onClick={submit} disabled={submitting} className="btn-primary">
              {submitting ? "Saving..." : "Save"}
            </button>
          </>
        }>
        <div className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <label className="block text-sm font-medium">First name
              <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} className="input-field mt-1" />
            </label>
            <label className="block text-sm font-medium">Last name
              <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} className="input-field mt-1" />
            </label>
          </div>
          <label className="block text-sm font-medium">Email
            <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="input-field mt-1" />
          </label>
          <label className="block text-sm font-medium">Phone (optional)
            <div className="mt-1"><PhoneInput value={form.phoneNumber} onChange={(v) => setForm({ ...form, phoneNumber: v })} /></div>
          </label>
          <label className="block text-sm font-medium">
            {editing ? "Password (leave blank to keep)" : "Password"}
            <div className="mt-1"><PasswordInput value={form.password} onChange={(v) => setForm({ ...form, password: v })} /></div>
          </label>
          <label className="block text-sm font-medium">Role
            <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as U["role"] })} className="input-field mt-1">
              <option value="USER">USER</option>
              <option value="INSPECTOR">INSPECTOR</option>
              <option value="ADMIN">ADMIN</option>
            </select>
          </label>
        </div>
      </Modal>
    </div>
  );
}
