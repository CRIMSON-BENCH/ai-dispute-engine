import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Section } from "@crimson-bench/core/ui";
import { howToLd, jsonLdString } from "@crimson-bench/core/seo";
import { getSpec } from "@/lib/tools/specs";
import { toUi } from "@/lib/tools/types";
import { ToolRunner } from "@/components/tools/ToolRunner";

export function toolMetadata(slug: string): Metadata {
  const s = getSpec(slug);
  if (!s) return {};
  return { title: s.title, description: s.blurb };
}

/** SEO-wrapped functional tool page: intro + HowTo JSON-LD + the interactive ToolRunner. */
export function ToolPage({ slug }: { slug: string }) {
  const spec = getSpec(slug);
  if (!spec) notFound();
  const ui = toUi(spec);
  const how = howToLd({
    name: spec.title,
    steps: [
      { name: "Enter your details", text: "Answer a few plain-English questions about your situation." },
      { name: "Preview free", text: "See a free, templated version instantly — no account needed." },
      { name: "Unlock the full version", text: `Generate the AI-written version tailored to your facts for ${spec.priceUsd}.` },
    ],
  });
  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-12 sm:py-16">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: jsonLdString(how) }}
        />
        <div className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{spec.title}</h1>
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">{spec.blurb}</p>
        </div>
        <ToolRunner ui={ui} />
      </Container>
    </Section>
  );
}
