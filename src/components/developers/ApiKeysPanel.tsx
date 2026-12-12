"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type ApiKey = {
  id: string;
  label: string | null;
  last4: string;
  createdAt: string;
  revokedAt: string | null;
};
type Status = "loading" | "ready" | "signin" | "nodb" | "error";

// Self-serve API-key management for /developers. Talks to /api/keys (session-authed).
// The full key is shown exactly once, on create; the list only ever shows the last 4 chars.
export function ApiKeysPanel() {
  const [status, setStatus] = useState<Status>("loading");
  const [keys, setKeys] = useState<ApiKey[]>([]);
  const [label, setLabel] = useState("");
  const [fresh, setFresh] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function load() {
    try {
      const r = await fetch("/api/keys");
      if (r.status === 401) return setStatus("signin");
      if (!r.ok) return setStatus("error");
      const d = await r.json();
      setKeys(Array.isArray(d.keys) ? d.keys : []);
      setStatus("ready");
    } catch {
      setStatus("error");
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function create() {
    setBusy(true);
    setFresh(null);
    try {
      const r = await fetch("/api/keys", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ label }),
      });
      if (r.status === 401) return setStatus("signin");
      if (r.status === 503) return setStatus("nodb");
      const d = await r.json().catch(() => ({}));
      if (d.key) {
        setFresh(d.key as string);
        setLabel("");
        await load();
      }
    } catch {
      setStatus("error");
    } finally {
      setBusy(false);
    }
  }

  async function revoke(id: string) {
    setBusy(true);
    try {
      await fetch(`/api/keys?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      await load();
    } catch {
      /* best-effort; the list reloads */
    } finally {
      setBusy(false);
    }
  }

  const box = "rounded-xl border border-slate-200 p-5 dark:border-slate-700";

  if (status === "loading") {
    return <div className={`mt-4 ${box} text-sm text-slate-500`}>Loading your keys…</div>;
  }
  if (status === "signin") {
    return (
      <div className={`mt-4 ${box}`}>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          <Link href="/login" className="font-semibold text-brand-700 underline dark:text-brand-400">
            Sign in
          </Link>{" "}
          to create and manage your API keys. Each key meters against your token wallet.
        </p>
      </div>
    );
  }
  if (status === "nodb") {
    return (
      <div className={`mt-4 ${box} text-sm text-slate-600 dark:text-slate-400`}>
        Key management comes online with the database. In the meantime the tools are fully usable in
        the app.
      </div>
    );
  }
  if (status === "error") {
    return (
      <div className={`mt-4 ${box} text-sm text-slate-600 dark:text-slate-400`}>
        Could not load your keys. Please refresh and try again.
      </div>
    );
  }

  return (
    <div className="mt-4 space-y-4">
      {fresh && (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
          <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
            Your new key — copy it now, it won&apos;t be shown again:
          </p>
          <code className="mt-2 block overflow-x-auto rounded-lg bg-slate-900 p-3 text-xs text-slate-100">
            {fresh}
          </code>
        </div>
      )}

      <div className={box}>
        <label htmlFor="key-label" className="text-sm font-medium text-slate-700 dark:text-slate-200">
          New key label (optional)
        </label>
        <div className="mt-2 flex gap-2">
          <input
            id="key-label"
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g. Production, Zapier, my-extension"
            maxLength={80}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900"
          />
          <button
            onClick={create}
            disabled={busy}
            className="whitespace-nowrap rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
          >
            {busy ? "Working…" : "Generate key"}
          </button>
        </div>
      </div>

      {keys.length > 0 && (
        <div className="overflow-hidden rounded-xl border border-slate-200 dark:border-slate-700">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500 dark:bg-slate-900">
              <tr>
                <th className="p-3">Key</th>
                <th className="p-3">Label</th>
                <th className="p-3">Created</th>
                <th className="p-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
              {keys.map((k) => (
                <tr key={k.id} className={k.revokedAt ? "opacity-50" : ""}>
                  <td className="p-3 font-mono text-xs">ade_…{k.last4}</td>
                  <td className="p-3 text-slate-600 dark:text-slate-400">{k.label || "—"}</td>
                  <td className="p-3 text-slate-500">{(k.createdAt || "").slice(0, 10)}</td>
                  <td className="p-3 text-right">
                    {k.revokedAt ? (
                      <span className="text-xs text-slate-400">revoked</span>
                    ) : (
                      <button
                        onClick={() => revoke(k.id)}
                        disabled={busy}
                        className="text-xs font-semibold text-red-600 hover:underline disabled:opacity-60 dark:text-red-400"
                      >
                        Revoke
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
