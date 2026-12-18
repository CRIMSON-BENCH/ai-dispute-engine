import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section, FeatureCard } from "@crimson-bench/core/ui";
import { SPECS, SPEC_SLUGS } from "@/lib/tools/specs";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";

export const metadata: Metadata = {
  title: "AI Legal Self-Help Tools",
  description:
    "Demand letters, dispute responses, settlement estimates, contract analysis, debt validation, and small-claims plans. Preview any tool free; generate the full tailored version with AI.",
};

export default function ToolsIndex() {
  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-16 sm:py-20">
        <div className="max-w-2xl">
          <h1 className="text-4xl font-bold tracking-tight">AI legal self-help tools</h1>
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">
            Preview any tool free, then generate the full version tailored to your situation. Every
            output is self-help software — not legal advice.
          </p>
        </div>

        {/* Guided flow entry — the Resolve Center threads these tools into one journey. */}
        <Link
          href="/resolve"
          className="mt-8 flex flex-col gap-3 rounded-2xl border border-teal-300 bg-teal-50 p-6 transition hover:border-teal-400 sm:flex-row sm:items-center sm:justify-between dark:border-teal-800 dark:bg-teal-950/40"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wide text-teal-700 dark:text-teal-400">
              Not sure where to start?
            </p>
            <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
              Use the guided Resolve Center
            </h2>
            <p className="mt-1 max-w-xl text-sm text-slate-600 dark:text-slate-400">
              Describe your dispute once, get a free snapshot, then let us thread the letter,
              delivery, deadline tracking, and your next move into one flow.
            </p>
          </div>
          <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white">
            Start the guided flow &rarr;
          </span>
        </Link>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {SPEC_SLUGS.map((slug) => {
            const s = SPECS[slug];
            return (
              <FeatureCard
                key={slug}
                href={`/tools/${slug}`}
                title={s.title}
                desc={s.blurb}
                badge={`from ${s.priceUsd}`}
              />
            );
          })}
        </div>
        <UplDisclaimer className="mt-12 max-w-2xl" />
      </Container>
    </Section>
  );
}
