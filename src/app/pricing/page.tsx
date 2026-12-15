import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section, PriceCard } from "@crimson-bench/core/ui";
import { ShieldCheck } from "lucide-react";
import { TIERS } from "@/lib/pricing";
import { CATALOG_STATS, WEDGE } from "@/lib/catalog";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { MobileTokenStoreDispute } from "@/components/MobileTokenStoreDispute";
import { clerkConfigured } from "@/lib/clerk-config";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Preview any demand letter free. Plans from $9.99/mo for unlimited state-specific letters, dispute responses, and self-help legal tools. Yearly billing saves 20%.",
};

export default function PricingPage() {
  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-16 sm:py-24">
        <div data-hide-in-app className="text-center">
          <p className="text-sm font-semibold text-brand-600 dark:text-brand-400">
            Plans for every dispute
          </p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Fair, flat pricing
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            Preview any letter free. Upgrade when you&apos;re ready to send. Yearly billing saves 20%.
          </p>
        </div>

        {/* Capacitor iOS: real in-app token & subscription purchases (StoreKit 2 → shared
            wallet, same ledger as Stripe). Rendered OUTSIDE the data-hide-in-app gate so it
            shows inside the iOS shell. On web + Android it renders its fallback (the
            .only-in-app notice, CSS-hidden off iOS), so those platforms keep the <PriceCard>
            Stripe flow below, unchanged.
            Gated by clerkConfigured(): the widget calls useAuth, which THROWS without a
            <ClerkProvider> (the layout only mounts one when Clerk is configured). Until auth is
            configured we render the companion notice directly — no useAuth — so /pricing never
            crashes. Matches the layout's ClerkProvider gating. */}
        {clerkConfigured() ? (
          <MobileTokenStoreDispute />
        ) : (
          <div className="only-in-app mx-auto mt-10 max-w-xl rounded-2xl border border-brand-200 bg-brand-50 p-6 text-center dark:border-brand-800 dark:bg-brand-950/40">
            <h2 className="text-lg font-semibold">Plans are managed on the web</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              This app is a free companion. Choose or change a plan at aidisputeengine.com —
              your plan and tokens work here automatically.
            </p>
          </div>
        )}

        <div data-hide-in-app className="contents">
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {TIERS.map((t) => (
            <PriceCard
              key={t.tier}
              tier={t.tier}
              price={t.monthly}
              cadence={t.cadence}
              features={t.features}
              cta={t.cta}
              href={t.href}
              highlight={t.highlight}
            />
          ))}
        </div>

        <p className="mt-6 text-center text-sm text-slate-500">
          Paid plans: yearly billing saves 20% (e.g. Pro is $11.99/mo billed yearly). Cancel anytime.
        </p>

        {/* À la carte — buy once, no subscription (owner Set 2) */}
        <div className="mx-auto mt-16 max-w-4xl rounded-2xl border border-slate-200 p-8 dark:border-slate-700">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">Just one dispute? Buy à la carte.</h2>
              <p className="mt-2 text-slate-600 dark:text-slate-400">
                No subscription needed. A single AI letter is $12.99, a full dispute kit $19.99 —
                across {CATALOG_STATS.disputeTypes} dispute types.
              </p>
              <p className="mt-3 inline-flex items-center gap-2 text-sm font-semibold text-green-700 dark:text-green-400">
                <ShieldCheck className="h-4 w-4" aria-hidden /> {WEDGE}
              </p>
            </div>
            <Link
              href="/catalog"
              className="shrink-0 rounded-lg bg-brand-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-700"
            >
              Browse the catalog
            </Link>
          </div>
        </div>
        </div>

        <UplDisclaimer className="mx-auto mt-12 max-w-2xl" />
      </Container>
    </Section>
  );
}
