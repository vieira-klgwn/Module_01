"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useAuth from "../../context/AuthContext";
import PasswordInput from "../../_components/PasswordInput";
import PhoneInput from "../../_components/PhoneInput";
import { isValidRwandaPhone } from "../../_lib/rwanda-phone";

export default function RegisterPage() {
  const router = useRouter();
  const { signup, user, loading } = useAuth();
  const [form, setForm] = useState({ firstName: "", lastName: "", email: "", phoneNumber: "", password: "" });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace("/dashboard");
  }, [loading, user, router]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.phoneNumber && !isValidRwandaPhone(form.phoneNumber)) {
      setError("Please enter a valid Rwanda phone number (+25078/79/72/73XXXXXXX)");
      return;
    }
    setError(null);
    setSubmitting(true);
    try { await signup({ ...form, phoneNumber: form.phoneNumber || undefined }); }
    catch (err: any) { setError(err.message || "Signup failed"); }
    finally { setSubmitting(false); }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold mb-1">Create account</h1>
      <p className="text-sm text-[var(--muted)] mb-6">All new accounts start with the USER role.</p>
      {error && <div className="mb-4 alert-error">{error}</div>}
      <form onSubmit={onSubmit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-sm font-medium">First name</label>
            <input value={form.firstName} onChange={(e) => setForm({ ...form, firstName: e.target.value })} required className="input-field mt-1" />
          </div>
          <div>
            <label className="text-sm font-medium">Last name</label>
            <input value={form.lastName} onChange={(e) => setForm({ ...form, lastName: e.target.value })} required className="input-field mt-1" />
          </div>
        </div>
        <div>
          <label className="text-sm font-medium">Email</label>
          <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required className="input-field mt-1" />
        </div>
        <div>
          <label className="text-sm font-medium">Phone (optional)</label>
          <div className="mt-1"><PhoneInput value={form.phoneNumber} onChange={(v) => setForm({ ...form, phoneNumber: v })} /></div>
        </div>
        <div>
          <label className="text-sm font-medium">Password</label>
          <div className="mt-1"><PasswordInput value={form.password} onChange={(v) => setForm({ ...form, password: v })} required autoComplete="new-password" /></div>
        </div>
        <button type="submit" disabled={submitting} className="w-full btn-primary py-2.5">
          {submitting ? "Creating..." : "Create account"}
        </button>
      </form>
      <p className="mt-4 text-sm text-center text-[var(--muted)]">
        Already have an account? <Link href="/login" className="text-[var(--accent)] hover:underline">Sign in</Link>
      </p>
    </div>
  );
}
