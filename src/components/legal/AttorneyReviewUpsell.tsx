import Link from "next/link";
import { Scale } from "lucide-react";

/**
 * The UPL-safe exit + revenue upsell (owner's SET 4: referral + DFY). Shown on tool outputs:
 * offers optional licensed-attorney review and an attorney referral. Server-safe.
 */
export function AttorneyReviewUpsell({ matter, className = "" }: { matter?: string; className?: string }) {
  return (
    <div
      className={`rounded-xl border border-brand-200 bg-brand-50 p-5 dark:border-brand-800 dark:bg-brand-950/40 ${className}`}
    >
      <div className="flex items-start gap-3">
        <Scale className="mt-0.5 h-5 w-5 shrink-0 text-brand-700 dark:text-brand-300" aria-hidden />
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
            Want a licensed attorney to review {matter ? `your ${matter}` : "this"}?
          </h3>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            For anything complex, high-value, or time-sensitive, a quick attorney review can be
            worth it. We can connect you with a licensed attorney in your state.
          </p>
          <div className="mt-3 flex flex-wrap gap-3">
            <Link
              href="/tools/attorney-review"
              data-hide-in-app
              className="rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700"
            >
              Add attorney review
            </Link>
            <Link
              href="/lawyer-referral"
              className="rounded-lg border border-brand-300 px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-100 dark:border-brand-700 dark:text-brand-300 dark:hover:bg-brand-900/40"
            >
              Find a lawyer
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
