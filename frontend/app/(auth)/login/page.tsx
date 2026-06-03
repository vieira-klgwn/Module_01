"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useAuth from "../../context/AuthContext";
import PasswordInput from "../../_components/PasswordInput";

export default function LoginPage() {
  const router = useRouter();
  const { login, user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, user, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);
    try { await login(email, password); }
    catch (err: any) { setError(err.message || "Login failed"); }
    finally { setSubmitting(false); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Sign in</h1>
      <p className="text-sm text-[var(--muted)] mb-6">Welcome back to FEMS</p>

      {error && <div className="mb-4 alert-error">{error}</div>}

      <form onSubmit={onSubmit} className="space-y-4">
        <div>
          <label className="text-sm font-medium">Email</label>
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required
            className="input-field mt-1" placeholder="jane@example.com" />
        </div>
        <div>
          <label className="text-sm font-medium">Password</label>
          <div className="mt-1">
            <PasswordInput value={password} onChange={setPassword} autoComplete="current-password" required />
          </div>
        </div>
        <button type="submit" disabled={submitting} className="w-full btn-primary py-2.5">
          {submitting ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <div className="mt-4 flex justify-between text-sm">
        <Link href="/forgot-password" className="text-[var(--accent)] hover:underline">Forgot password?</Link>
        <Link href="/register" className="text-[var(--accent)] hover:underline">Create account</Link>
      </div>
    </div>
  );
}
