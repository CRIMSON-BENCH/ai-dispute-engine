import type { Metadata } from "next";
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
