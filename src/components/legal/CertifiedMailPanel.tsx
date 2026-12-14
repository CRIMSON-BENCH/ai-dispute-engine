"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, CheckCircle2 } from "lucide-react";
import { BuyButton } from "@/components/BuyButton";

type Addr = { name: string; line1: string; line2: string; city: string; state: string; zip: string };
const EMPTY: Addr = { name: "", line1: "", line2: "", city: "", state: "", zip: "" };

type Status =
  | { kind: "idle" }
  | { kind: "needs_addon"; sku: string }
  | { kind: "login" }
  | { kind: "unavailable" }
  | { kind: "error"; msg: string }
  | { kind: "sent"; tracking?: string; expected?: string };

/**
 * "Mail it for you" — certified mail with proof of delivery. Gated by the certified-mail add-on
 * (handled server-side); the user enters the recipient address and sends. If the provider isn't
 * connected yet, it says so cleanly rather than failing.
 */
export function CertifiedMailPanel({ letter, title }: { letter: string; title: string }) {
  const [open, setOpen] = useState(false);
  const [to, setTo] = useState<Addr>(EMPTY);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<Status>({ kind: "idle" });

  const set = (k: keyof Addr, v: string) => setTo((p) => ({ ...p, [k]: v }));
  const ready = to.name && to.line1 && to.city && to.state && to.zip;

  async function send() {
    setStatus({ kind: "idle" });
    setLoading(true);
    try {
      const r = await fetch("/api/mail/certified", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ to, letter, title }),
      });
      if (r.status === 401) return setStatus({ kind: "login" });
      if (r.status === 503) return setStatus({ kind: "unavailable" });
      const d = await r.json().catch(() => ({}));
      if (r.status === 402) return setStatus({ kind: "needs_addon", sku: d.sku });
      if (!r.ok) return setStatus({ kind: "error", msg: "Could not send. Please check the address and try again." });
      setStatus({ kind: "sent", tracking: d.trackingNumber, expected: d.expectedDelivery });
    } catch {
      setStatus({ kind: "error", msg: "Could not send. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-800";

  if (status.kind === "sent") {
    return (
      <div data-hide-in-app className="rounded-2xl border border-green-200 bg-green-50 p-5 dark:border-green-900 dark:bg-green-950/30">
        <div className="flex items-center gap-2 text-sm font-semibold text-green-800 dark:text-green-300">
          <CheckCircle2 className="h-5 w-5" aria-hidden />
          Your letter is on its way — certified mail
        </div>
        <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
          {status.tracking ? <>Tracking number: <span className="font-medium">{status.tracking}</span>. </> : null}
          {status.expected ? <>Expected delivery {status.expected}.</> : "You'll have proof of delivery for your records."}
        </p>
      </div>
    );
  }

  return (
    <div data-hide-in-app className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center gap-3 text-left"
      >
        <Mail className="h-5 w-5 shrink-0 text-brand-600" aria-hidden />
        <span className="flex-1">
          <span className="block text-sm font-semibold text-slate-900 dark:text-white">
            Mail it for you — certified, with proof of delivery
          </span>
          <span className="block text-xs text-slate-500 dark:text-slate-400">
            We print and mail your letter USPS certified with return receipt.
          </span>
        </span>
        <span className="text-xs font-medium text-brand-700 dark:text-brand-400">{open ? "Close" : "Set up"}</span>
      </button>

      {open && (
        <div className="mt-4 space-y-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <input className={inputCls} placeholder="Recipient name" value={to.name} onChange={(e) => set("name", e.target.value)} />
            <input className={inputCls} placeholder="Street address" value={to.line1} onChange={(e) => set("line1", e.target.value)} />
            <input className={inputCls} placeholder="Apt, suite (optional)" value={to.line2} onChange={(e) => set("line2", e.target.value)} />
            <input className={inputCls} placeholder="City" value={to.city} onChange={(e) => set("city", e.target.value)} />
            <input className={inputCls} placeholder="State (e.g. CA)" value={to.state} onChange={(e) => set("state", e.target.value)} />
            <input className={inputCls} placeholder="ZIP" value={to.zip} onChange={(e) => set("zip", e.target.value)} />
          </div>

          <button
            onClick={send}
            disabled={loading || !ready}
            className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
          >
            {loading ? "Sending…" : "Send certified letter"}
          </button>

          {status.kind === "needs_addon" && (
            <div className="rounded-lg border border-brand-200 bg-brand-50 p-3 dark:border-brand-800 dark:bg-brand-950/40">
              <p className="mb-2 text-sm text-slate-700 dark:text-slate-300">
                Add certified mail with tracking to send this letter.
              </p>
              <BuyButton
                sku={status.sku}
                label="Add certified mail"
                className="inline-flex items-center justify-center rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700"
              />
            </div>
          )}
          {status.kind === "login" && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              <Link href="/signup" className="font-semibold text-brand-700 underline dark:text-brand-400">Create a free account</Link> to mail your letter.
            </p>
          )}
          {status.kind === "unavailable" && (
            <p className="text-sm text-slate-600 dark:text-slate-400">
              Certified mailing is coming online shortly. In the meantime, download your court-ready packet above and mail it yourself.
            </p>
          )}
          {status.kind === "error" && <p className="text-sm text-amber-600">{status.msg}</p>}
        </div>
      )}
    </div>
  );
}
