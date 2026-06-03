"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import useAuth from "../../../context/AuthContext";
import { api, apiErrorMessage } from "../../../_lib/api";
import { statusBadgeClass } from "../../../_lib/status-badge";
import Loading from "../../../_components/Loading";
import Modal from "../../../_components/Modal";

export default function ExtinguisherDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const isAdmin = user?.role === "ADMIN";
  const isInspector = user?.role === "INSPECTOR";

  const [data, setData] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [assignOpen, setAssignOpen] = useState(false);
  const [assignUserId, setAssignUserId] = useState(0);
  const [busy, setBusy] = useState(false);

  const reload = () => api.get(`/extinguishers/${id}/details`).then((r) => setData(r.data));

  useEffect(() => {
    reload().catch((e) => setError(apiErrorMessage(e)));
    if (user?.role === "ADMIN") {
      api.get("/users", { params: { limit: 100 } }).then((r) => setUsers(r.data.data)).catch(() => {});
    }
  }, [id, user?.role]);

  const assign = async () => {
    if (!assignUserId) { setError("Please select a user"); return; }
    setBusy(true);
    setError(null);
    try {
      await api.post(`/extinguishers/${id}/assign-user`, { userId: assignUserId });
      setAssignOpen(false);
      await reload();
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setBusy(false); }
  };

  const removeAssign = async () => {
    if (!confirm("Remove assignment?")) return;
    try {
      await api.delete(`/extinguishers/${id}/assign-user`);
      await reload();
    } catch (e) { setError(apiErrorMessage(e)); }
  };

  if (error && !data) return <div className="alert-error">{error}</div>;
  if (!data) return <Loading label="Loading extinguisher..." />;

  return (
    <div className="space-y-6">
      {error && <div className="alert-error">{error}</div>}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link href="/dashboard/extinguishers" className="text-sm text-[var(--accent)] hover:underline">← Back to list</Link>
          <h2 className="text-2xl font-bold mt-1">{data.serialNumber}</h2>
          <p className="text-[var(--muted)]">{data.location}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {isAdmin && (
            <>
              <button type="button" onClick={() => setAssignOpen(true)} className="btn-primary">Assign User</button>
              {data.user && (
                <button type="button" onClick={removeAssign} className="btn-secondary">Remove Assignment</button>
              )}
            </>
          )}
          {isInspector && (
            <>
              <Link href="/dashboard/inspections" className="btn-primary">Schedule Inspection</Link>
              <Link href="/dashboard/maintenance" className="btn-secondary">Log Maintenance</Link>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {[
          ["Type", data.type], ["Size", data.size],
          ["Status", <span key="st" className={statusBadgeClass(data.status)}>{data.status}</span>],
          ["Installation", data.installationDate ? new Date(data.installationDate).toLocaleDateString() : "—"],
          ["Expiry", data.expiryDate ? new Date(data.expiryDate).toLocaleDateString() : "—"],
          ["Compliance", data.complianceStatus],
          ["Assigned User", data.user ? `${data.user.firstName} ${data.user.lastName}` : "Unassigned"],
          ["Created", new Date(data.createdAt).toLocaleString()],
          ["Updated", new Date(data.updatedAt).toLocaleString()],
        ].map(([label, val]) => (
          <div key={label as string} className="card p-4">
            <p className="text-xs text-[var(--muted)] uppercase tracking-wide">{label}</p>
            <div className="font-medium mt-1">{val}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-5">
          <h3 className="font-semibold mb-3">Inspection History</h3>
          {data.inspections?.length ? data.inspections.map((i: any) => (
            <div key={i.id} className="py-2 border-b border-[var(--border)] text-sm flex justify-between gap-2">
              <span className={statusBadgeClass(i.status)}>{i.status}</span>
              <span className="text-[var(--muted)]">{new Date(i.date).toLocaleDateString()} {i.time}</span>
            </div>
          )) : <p className="text-[var(--muted)] text-sm">No inspections yet.</p>}
        </div>
        <div className="card p-5">
          <h3 className="font-semibold mb-3">Maintenance History</h3>
          {data.maintenanceRecords?.length ? data.maintenanceRecords.map((m: any) => (
            <div key={m.id} className="py-2 border-b border-[var(--border)] text-sm">
              <p>{m.actionTaken}</p>
              <p className="text-[var(--muted)] text-xs">{new Date(m.actionDate).toLocaleDateString()} — {m.inspector?.firstName} {m.inspector?.lastName}</p>
            </div>
          )) : <p className="text-[var(--muted)] text-sm">No maintenance records.</p>}
        </div>
      </div>

      <Modal open={assignOpen} onClose={() => setAssignOpen(false)} title="Assign User"
        footer={
          <>
            <button type="button" onClick={() => setAssignOpen(false)} className="btn-secondary">Cancel</button>
            <button type="button" onClick={assign} disabled={busy} className="btn-primary">
              {busy ? "Assigning..." : "Assign"}
            </button>
          </>
        }>
        <select className="input-field" value={assignUserId} onChange={(e) => setAssignUserId(+e.target.value)}>
          <option value={0}>Select user...</option>
          {users.filter((u) => u.role === "USER").map((u) => (
            <option key={u.id} value={u.id}>{u.firstName} {u.lastName} ({u.email})</option>
          ))}
        </select>
      </Modal>
    </div>
  );
}
