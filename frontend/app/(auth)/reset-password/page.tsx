"use client";
import { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { api, apiErrorMessage } from "../../_lib/api";
import PasswordInput from "../../_components/PasswordInput";

function ResetForm() {
  const params = useSearchParams();
  const router = useRouter();
  const [token, setToken] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => { setToken(params.get("token") || ""); }, [params]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setErr(null); setMsg(null);
    try {
      const res = await api.post("/auth/reset-password", { token, newPassword: password });
      setMsg(res.data.message + " — Redirecting to login...");
      setTimeout(() => router.push("/login"), 1500);
    } catch (e) { setErr(apiErrorMessage(e)); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Reset password</h1>
      <p className="text-sm text-[var(--muted)] mb-6">Choose a new password for your account.</p>
      {msg && <div className="mb-4 alert-success">{msg}</div>}
      {err && <div className="mb-4 alert-error">{err}</div>}
      <form onSubmit={onSubmit} className="space-y-3">
        <div>
          <label className="text-sm font-medium">Reset token</label>
          <input value={token} onChange={(e) => setToken(e.target.value)} required className="input-field mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">New password</label>
          <div className="mt-1"><PasswordInput value={password} onChange={setPassword} required autoComplete="new-password" /></div>
        </div>
        <button type="submit" disabled={busy} className="w-full btn-primary py-2.5">
          {busy ? "Saving..." : "Reset password"}
        </button>
      </form>
      <p className="mt-4 text-sm text-center">
        <Link href="/login" className="text-[var(--accent)] hover:underline">Back to login</Link>
      </p>
    </div>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<p className="text-[var(--muted)]">Loading...</p>}>
      <ResetForm />
    </Suspense>
  );
}
