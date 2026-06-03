"use client";
import { useEffect, useState } from "react";
import { api, apiErrorMessage } from "../../_lib/api";
import Loading from "../../_components/Loading";
import PasswordInput from "../../_components/PasswordInput";

type Me = {
  id: number;
  email: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string;
  role: "ADMIN" | "INSPECTOR" | "USER";
  createdAt: string;
};

export default function ProfilePage() {
  const [me, setMe] = useState<Me | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwdMsg, setPwdMsg] = useState<string | null>(null);
  const [pwdErr, setPwdErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get("/users/me")
      .then((r) => setMe(r.data))
      .catch((e) => setError(apiErrorMessage(e)));
  }, []);

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdErr(null); setPwdMsg(null); setBusy(true);
    try {
      const res = await api.post("/auth/change-password", { currentPassword, newPassword });
      setPwdMsg(res.data.message);
      setCurrentPassword(""); setNewPassword("");
    } catch (e) { setPwdErr(apiErrorMessage(e)); }
    finally { setBusy(false); }
  };

  if (error) return <div className="alert-error">{error}</div>;
  if (!me) return <Loading label="Loading profile..." />;

  return (
    <div className="space-y-6 max-w-lg">
      <h2 className="text-2xl font-bold">My profile</h2>

      <div className="card p-6 space-y-3">
        <Row label="Name" value={`${me.firstName} ${me.lastName}`} />
        <Row label="Email" value={me.email} />
        <Row label="Phone" value={me.phoneNumber || "—"} />
        <Row label="Role" value={me.role} />
        <Row label="Member since" value={new Date(me.createdAt).toLocaleDateString()} />
      </div>

      <div className="card p-6">
        <h3 className="font-semibold mb-4">Change password</h3>
        {pwdMsg && <div className="mb-3 alert-success">{pwdMsg}</div>}
        {pwdErr && <div className="mb-3 alert-error">{pwdErr}</div>}
        <form onSubmit={changePassword} className="space-y-3">
          <label className="block text-sm font-medium">
            Current password
            <div className="mt-1"><PasswordInput value={currentPassword} onChange={setCurrentPassword} required autoComplete="current-password" /></div>
          </label>
          <label className="block text-sm font-medium">
            New password
            <div className="mt-1"><PasswordInput value={newPassword} onChange={setNewPassword} required autoComplete="new-password" /></div>
          </label>
          <button type="submit" disabled={busy} className="btn-primary">
            {busy ? "Saving..." : "Update password"}
          </button>
        </form>
      </div>
    </div>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="grid grid-cols-3 gap-3 text-sm">
      <span className="text-[var(--muted)]">{label}</span>
      <span className="col-span-2 font-medium">{value}</span>
    </div>
  );
}
