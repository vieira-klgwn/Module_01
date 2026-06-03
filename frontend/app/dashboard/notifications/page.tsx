"use client";
import { useState } from "react";
import { api, apiErrorMessage } from "../../_lib/api";

export default function NotificationsPage() {
  const [email, setEmail] = useState("");
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const sendTest = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await api.get("/notifications/test", { params: email ? { email } : {} });
      setResult(`Email sent successfully to ${res.data.to}`);
    } catch (e) { setError(apiErrorMessage(e)); }
    finally { setLoading(false); }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Notifications</h2>

      <div className="rounded-xl bg-[var(--surface)] border border-[var(--border)] p-6 max-w-lg">
        <h3 className="font-semibold mb-2">Test Email (Notification Service)</h3>
        <p className="text-sm text-[var(--muted)] mb-4">
          Sends a real email via the Notification microservice using SMTP credentials from .env.
          Emails are also sent automatically when you schedule inspections, log maintenance, or use forgot password.
        </p>

        <label className="block text-sm mb-3">
          Email address (optional — defaults to SMTP_USER)
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com"
            className="mt-1 w-full rounded-md border border-[var(--border)] px-3 py-2" />
        </label>

        <button onClick={sendTest} disabled={loading}
          className="rounded-md bg-[var(--accent)] text-white px-4 py-2 text-sm disabled:opacity-50">
          {loading ? "Sending..." : "Send Test Email"}
        </button>

        {result && <p className="mt-3 text-green-600 text-sm">{result}</p>}
        {error && <p className="mt-3 text-red-600 text-sm">{error}</p>}
      </div>

      <div className="mt-6 rounded-xl bg-[var(--surface)] border border-[var(--border)] p-6 max-w-lg">
        <h3 className="font-semibold mb-2">Automatic Notifications</h3>
        <ul className="text-sm space-y-2 text-[var(--muted)]">
          <li>📧 <strong>Inspection scheduled</strong> — email to scheduler and inspector</li>
          <li>📧 <strong>Maintenance logged</strong> — email to admin</li>
          <li>📧 <strong>Forgot password</strong> — reset link email</li>
          <li>⏰ <strong>Expiry reminder</strong> — cron job daily at 8 AM (7 days before expiry)</li>
          <li>⏰ <strong>Weekly summary</strong> — cron job every Monday at 9 AM</li>
        </ul>
      </div>
    </div>
  );
}
