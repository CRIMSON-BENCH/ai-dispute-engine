import type { Metadata } from "next";
import Link from "next/link";
import { TrackEvent } from "@/components/analytics/Track";

// One-off purchase lands here after Stripe (payment mode) so the "paid" conversion fires on a
// single dynamic page — never on the 30k statically generated catalog pages. Dynamic by nature
// (reads the return params); SSG elsewhere is unaffected.
export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Payment complete", robots: { index: false } };

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ to?: string }>;
}) {
  const sp = await searchParams;
  // Only honour internal paths — never redirect/link off-site from a user-supplied param.
  const to = typeof sp.to === "string" && sp.to.startsWith("/") && !sp.to.startsWith("//") ? sp.to : "/vault";

  return (
    <div className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-lg px-4 py-20 text-center">
        {/* Conversion funnel: paid (one-off). */}
        <TrackEvent name="purchase_completed" data={{ kind: "oneoff" }} />
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300">
          ✓
        </div>
        <h1 className="mt-5 text-2xl font-bold tracking-tight">Payment complete</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Your purchase is confirmed. You can pick up right where you left off.
        </p>
        <div className="mt-6 flex items-center justify-center gap-3">
          <Link
            href={to}
            className="rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Continue
          </Link>
          <Link
            href="/vault"
            className="rounded-lg border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-700 hover:border-brand-300 dark:border-slate-700 dark:text-slate-200"
          >
            Go to your vault
          </Link>
        </div>
      </div>
    </div>
  );
}
