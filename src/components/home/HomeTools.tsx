import Link from "next/link";
import { Container, Section, FeatureCard } from "@crimson-bench/core/ui";
import { SPECS } from "@/lib/tools/specs";

const FEATURED = [
  "demand-letter",
  "am-i-screwed",
  "dispute-response",
  "settlement-calculator",
  "debt-validation",
  "small-claims-wizard",
];

/** Surfaces the functional AI tools on the home page (Look lane). */
export function HomeTools() {
  return (
    <Section className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
      <Container className="py-20 sm:py-24">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Tools that do the work</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            Preview any tool free. Generate the full, tailored version when you&apos;re ready.
          </p>
        </div>
        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURED.map((slug) => {
            const s = SPECS[slug];
            if (!s) return null;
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
        <div className="mt-8 text-center">
          <Link
            href="/tools"
            className="text-sm font-semibold text-brand-700 hover:underline dark:text-brand-400"
          >
            See all tools →
          </Link>
        </div>
      </Container>
    </Section>
  );
}
