"use client";

import { useState } from "react";
import { track } from "@vercel/analytics";
import Link from "next/link";

/**
 * À-la-carte purchase button → POST /api/checkout/oneoff → Stripe Checkout (payment mode).
 * Degrades gracefully: 401 → sign up, 503 → explain checkout isn't switched on yet.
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
  const [notice, setNotice] = useState<{ msg: string; href?: string; cta?: string } | null>(null);

  async function buy() {
    setNotice(null);
    setLoading(true);
    // Conversion funnel: checkout started (one-off).
    track("checkout_started", { kind: "oneoff", sku });
    try {
      const r = await fetch("/api/checkout/oneoff", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ sku }),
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

  return (
    <div>
      <button
        onClick={buy}
        disabled={loading}
        className={
          className ??
          "w-full rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
        }
      >
        {loading ? "Starting checkout…" : label}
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
