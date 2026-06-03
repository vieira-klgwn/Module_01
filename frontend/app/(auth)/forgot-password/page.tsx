"use client";
import { useState } from "react";
import Link from "next/link";
import { api, apiErrorMessage } from "../../_lib/api";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true); setMsg(null); setErr(null);
    try {
      const res = await api.post("/auth/forgot-password", { email });
      setMsg(res.data.message);
    } catch (e) { setErr(apiErrorMessage(e)); }
    finally { setBusy(false); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Forgot password</h1>
      <p className="text-sm text-[var(--muted)] mb-6">We will email you a reset link.</p>

      {msg && <div className="mb-4 alert-success">{msg}</div>}
      {err && <div className="mb-4 alert-error">{err}</div>}

      <form onSubmit={onSubmit} className="space-y-4">
        <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
          placeholder="jane@example.com" className="input-field" />
        <button type="submit" disabled={busy} className="w-full btn-primary py-2.5">
          {busy ? "Sending..." : "Send reset link"}
        </button>
      </form>

      <p className="mt-4 text-sm text-center">
        <Link href="/login" className="text-[var(--accent)] hover:underline">Back to login</Link>
      </p>
    </div>
  );
}
