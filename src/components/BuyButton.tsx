"use client";

import { useState } from "react";
import { track } from "@vercel/analytics";
import Link from "next/link";
import { acknowledgementText } from "@crimson-bench/core/legal";
import { SITE } from "@/lib/site";

/**
 * À-la-carte purchase button → POST /api/checkout/oneoff → Stripe Checkout (payment mode).
 * First click reveals the mandatory per-purchase clickwrap (UPL); the purchase proceeds only
 * after the user checks it. Degrades gracefully: 401 → sign up, 503 → checkout not switched on.
 */
export function BuyButton({
  sku,
  label,
  className,
}: {
  sku: string;
  label: string;
  className?: string;
}) {
  const [loading, setLoading] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [acked, setAcked] = useState(false);
  const [notice, setNotice] = useState<{ msg: string; href?: string; cta?: string } | null>(null);

  const btnClass =
    className ??
    "w-full rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60";

  async function buy() {
    setNotice(null);
    setLoading(true);
    // Conversion funnel: checkout started (one-off).
    track("checkout_started", { kind: "oneoff", sku });
    try {
      const r = await fetch("/api/checkout/oneoff", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sku, ack: true }),
      });
      if (r.status === 401) {
        setNotice({ msg: "Create a free account to buy.", href: "/signup", cta: "Create free account" });
        return;
      }
      if (r.status === 503) {
        setNotice({ msg: "Checkout is being switched on — try the free preview meanwhile." });
        return;
      }
      const d = await r.json().catch(() => ({}));
      if (d.url) {
        window.location.href = d.url as string;
        return;
      }
      setNotice({ msg: "Could not start checkout. Please try again." });
    } catch {
      setNotice({ msg: "Could not start checkout. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  if (!confirming) {
    return (
      <div data-hide-in-app>
        <button onClick={() => setConfirming(true)} className={btnClass}>
          {label}
        </button>
      </div>
    );
  }

  return (
    <div data-hide-in-app>
      <label className="flex cursor-pointer items-start gap-2.5 rounded-lg border border-slate-200 p-3 text-left dark:border-slate-700">
        <input
          type="checkbox"
          checked={acked}
          onChange={(e) => setAcked(e.target.checked)}
          className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
        />
        <span className="text-xs leading-relaxed text-slate-700 dark:text-slate-300">
          {acknowledgementText({ appName: SITE.appName, context: "purchase" })}
        </span>
      </label>
      <button onClick={buy} disabled={loading || !acked} className={`mt-2 ${btnClass}`}>
        {loading ? "Starting checkout…" : "Confirm & continue"}
      </button>
      {notice && (
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          {notice.msg}
          {notice.href && (
            <Link href={notice.href} className="ml-1 font-semibold text-brand-700 underline dark:text-brand-400">
              {notice.cta ?? "Continue"}
            </Link>
          )}
        </p>
      )}
    </div>
  );
}
