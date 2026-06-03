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
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Notifications</h2>

      <div className="card p-6 max-w-lg">
        <h3 className="font-semibold mb-2">Test Email</h3>
        <p className="text-sm text-[var(--muted)] mb-4">
          Sends a real email via the Notification microservice. Emails are also sent when you schedule inspections, log maintenance, or reset passwords.
        </p>

        <label className="block text-sm font-medium mb-3">
          Email address (optional)
          <input type="email" value={email} onChange={(e) => setEmail(e.target.value)}
            placeholder="your@email.com" className="input-field mt-1" />
        </label>

        <button type="button" onClick={sendTest} disabled={loading} className="btn-primary">
          {loading ? "Sending..." : "Send Test Email"}
        </button>

        {result && <p className="mt-3 alert-success">{result}</p>}
        {error && <p className="mt-3 alert-error">{error}</p>}
      </div>

      <div className="card p-6 max-w-lg">
        <h3 className="font-semibold mb-2">Automatic Notifications</h3>
        <ul className="text-sm space-y-2 text-[var(--muted)]">
          <li>Inspection scheduled — email to scheduler and inspector</li>
          <li>Maintenance logged — notification to admin</li>
          <li>Forgot password — reset link email</li>
          <li>Expiry reminder — daily cron (7 days before expiry)</li>
          <li>Weekly summary — Monday 9 AM</li>
        </ul>
      </div>
    </div>
  );
}
