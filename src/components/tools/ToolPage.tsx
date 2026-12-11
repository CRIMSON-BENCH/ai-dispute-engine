import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Container, Section } from "@crimson-bench/core/ui";
import { howToLd, productLd, faqLd, jsonLdString } from "@crimson-bench/core/seo";
import { getSpec } from "@/lib/tools/specs";
import { toUi } from "@/lib/tools/types";
import { ToolRunner } from "@/components/tools/ToolRunner";
import { SITE } from "@/lib/site";

export function toolMetadata(slug: string): Metadata {
  const s = getSpec(slug);
  if (!s) return {};
  return { title: s.title, description: s.blurb };
}

/** SEO-rich functional tool page (§3.7): intro + HowTo/Product/FAQ JSON-LD + ToolRunner + FAQ. */
export function ToolPage({ slug }: { slug: string }) {
  const spec = getSpec(slug);
  if (!spec) notFound();
  const ui = toUi(spec);
  const url = `${SITE.url}/tools/${slug}`;
  const priceNumber = spec.priceUsd.replace(/[^0-9.]/g, "");

  const how = howToLd({
    name: spec.title,
    steps: [
      { name: "Enter your details", text: "Answer a few plain-English questions about your situation." },
      { name: "Preview free", text: "See a free, templated version instantly — no account needed." },
      { name: "Unlock the full version", text: `Generate the AI-written version tailored to your facts for ${spec.priceUsd}.` },
    ],
  });
  const product = productLd({
    name: spec.title,
    description: spec.blurb,
    url,
    priceUsd: priceNumber,
    brand: SITE.appName,
  });
  const faqs = [
    {
      question: "Is this legal advice?",
      answer: `No. ${SITE.appName} is self-help software, not a law firm, and does not provide legal advice. You prepare your own document; for advice about your situation, consult a licensed attorney.`,
    },
    {
      question: "Do I need an account to try it?",
      answer: "No — the preview is free and needs no account. The full, AI-tailored version requires an account and a plan or tokens.",
    },
    {
      question: "Will it be right for my state?",
      answer: "The full version is tailored to the state you select. Laws and deadlines change, so verify anything time-sensitive with a licensed attorney in your state.",
    },
  ];
  const faq = faqLd(faqs);

  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-12 sm:py-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(how) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(product) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faq) }} />

        <div className="mb-8 max-w-2xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{spec.title}</h1>
          <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">{spec.blurb}</p>
        </div>

        <ToolRunner ui={ui} />

        {/* FAQ (§3.7 rich page) */}
        <div className="mt-16 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight">Common questions</h2>
          <dl className="mt-6 space-y-6">
            {faqs.map((f) => (
              <div key={f.question}>
                <dt className="font-semibold text-slate-900 dark:text-white">{f.question}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {f.answer}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </Section>
  );
}
