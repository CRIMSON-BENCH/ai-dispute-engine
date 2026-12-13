import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section, Button } from "@crimson-bench/core/ui";
import { STATES } from "@/lib/states";
import { SITE } from "@/lib/site";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";

export const metadata: Metadata = {
  title: "Demand Letter Templates by State — Free Preview, Verified Citations",
  description:
    "Free demand letter templates for all 50 states + DC. Each guide has the real state statutes, small-claims limits, and deadlines. Generate an AI-written letter that cites only verified law.",
  alternates: { canonical: `${SITE.url}/demand-letter` },
};

export default function DemandLetterHub() {
  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-12 sm:py-16">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Demand letter templates, by state
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
            A demand letter is the first, cheapest step to getting paid — it often works before any
            court. Pick your state for the real statutes, deadlines, and small-claims limits, then
            generate a letter that cites <strong>only verified law</strong>, never an invented
            citation.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button href="/tools/demand-letter" variant="primary">
              Generate my demand letter →
            </Button>
            <Button href="/respond-to-demand-letter" variant="secondary">
              I received a demand letter
            </Button>
          </div>
        </div>

        <h2 className="mt-14 text-2xl font-bold tracking-tight">Choose your state</h2>
        <ul className="mt-6 grid grid-cols-2 gap-x-6 gap-y-2 sm:grid-cols-3 lg:grid-cols-4">
          {STATES.map((s) => (
            <li key={s.slug}>
              <Link
                href={`/demand-letter/${s.slug}`}
                className="text-sm text-brand-700 hover:underline dark:text-brand-400"
              >
                {s.name} demand letter
              </Link>
            </li>
          ))}
        </ul>

        <UplDisclaimer className="mt-14 max-w-3xl" />
      </Container>
    </Section>
  );
}
