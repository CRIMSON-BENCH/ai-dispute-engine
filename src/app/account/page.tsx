import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { requireUser } from "@crimson-bench/core/auth";
import { recordConsent } from "@/lib/matters";
import { SITE } from "@/lib/site";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { TrackEvent } from "@/components/analytics/Track";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Your account" };

export default async function AccountPage({
  searchParams,
}: {
  searchParams: Promise<{ checkout?: string }>;
}) {
  // Middleware already gates this route; requireUser() is the belt-and-suspenders check.
  const userId = await requireUser();

  // Record the signup consent once per user (idempotent) — the versioned, timestamped
  // DB record that makes acceptance auditable (BUILD-SPEC §3.6). firstSignup drives the
  // one-time signup conversion event below.
  const h = await headers();
  const { firstSignup } = await recordConsent({
    userId,
    scope: "signup",
    ip: h.get("x-forwarded-for")?.split(",")[0]?.trim() || undefined,
    userAgent: h.get("user-agent") || undefined,
  });

  const sp = await searchParams;
  const subscriptionPaid = sp.checkout === "success";

  return (
    <div className="bg-white dark:bg-slate-950">
      {/* Conversion funnel (server-decided → fired once by a thin client shim). */}
      {firstSignup && <TrackEvent name="signup_completed" />}
      {subscriptionPaid && (
        <TrackEvent name="purchase_completed" data={{ kind: "subscription" }} />
      )}
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-bold tracking-tight">Your account</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Welcome to {SITE.appName}. Pick up where you left off, or start a new dispute.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          <Link
            href="/disputes"
            className="rounded-xl border border-slate-200 p-5 transition hover:border-brand-300 hover:shadow-sm dark:border-slate-700"
          >
            <h2 className="font-semibold text-slate-900 dark:text-white">Start a dispute</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Generate a demand letter or dispute response.
            </p>
          </Link>
          <Link
            href="/vault"
            className="rounded-xl border border-slate-200 p-5 transition hover:border-brand-300 hover:shadow-sm dark:border-slate-700"
          >
            <h2 className="font-semibold text-slate-900 dark:text-white">Document vault</h2>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Your saved letters and case documents.
            </p>
          </Link>
        </div>

        <UplDisclaimer className="mt-10" />
      </div>
    </div>
  );
}
