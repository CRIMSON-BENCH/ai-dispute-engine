import type { Metadata } from "next";
import { Container, Section, PriceCard } from "@crimson-bench/core/ui";
import { TIERS } from "@/lib/pricing";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";

export const metadata: Metadata = {
  title: "Pricing",
  description:
    "Preview any demand letter free. Plans from $9.99/mo for unlimited state-specific letters, dispute responses, and self-help legal tools. Yearly billing saves 20%.",
};

export default function PricingPage() {
  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-16 sm:py-24">
        <div className="text-center">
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

        <UplDisclaimer className="mx-auto mt-12 max-w-2xl" />
      </Container>
    </Section>
  );
}
