import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section } from "@crimson-bench/core/ui";
import { faqLd, jsonLdString } from "@crimson-bench/core/seo";
import { ShieldCheck, Check } from "lucide-react";
import { DFY_TIERS, ADDONS, WEDGE } from "@/lib/catalog";
import { BuyButton } from "@/components/BuyButton";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Done-for-you — we draft and send it for you",
  description:
    "Hand us the facts and we draft your dispute letter, verify the citations, and mail it certified — or take the full packet to a licensed attorney for review. Two tiers.",
  alternates: { canonical: `${SITE.url}/done-for-you` },
};

const FAQS = [
  {
    question: "Who writes the letter?",
    answer: `${SITE.appName} drafts it with the same verified-citation engine as our self-serve tools, then a person reviews the formatting before it's mailed. ${SITE.appName} is not a law firm and does not provide legal advice.`,
  },
  {
    question: "What's the difference between the two tiers?",
    answer:
      "The letter tier is a single drafted-and-mailed letter at a flat price. The full packet is the complete escalation — demand, follow-up, evidence packet, and small-claims documents — reviewed by a licensed attorney in your state before you file, scoped per matter.",
  },
  {
    question: "Is the full packet legal representation?",
    answer:
      "No. The packet is prepared as self-help software and then reviewed by an independent licensed attorney we refer you to. The attorney sets their own fee and is responsible for their own advice.",
  },
];

export default function DoneForYouPage() {
  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-14 sm:py-20">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd(FAQS)) }} />

        <div className="max-w-3xl">
          <h1 className="text-4xl font-bold tracking-tight sm:text-5xl">Done-for-you</h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
            Don't want to touch it yourself? Give us the facts and we'll handle the drafting, the
            citations, and the mailing — or take the whole matter to a licensed attorney.
          </p>
          <p className="mt-4 inline-flex items-center gap-2 rounded-full bg-green-50 px-4 py-2 text-sm font-semibold text-green-800 dark:bg-green-950/40 dark:text-green-300">
            <ShieldCheck className="h-4 w-4" aria-hidden /> {WEDGE}
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-2">
          {DFY_TIERS.map((t) => (
            <div
              key={t.slug}
              className="flex flex-col rounded-2xl border border-slate-200 p-7 dark:border-slate-700"
            >
              <div className="flex items-baseline justify-between">
                <h2 className="text-xl font-semibold">{t.name}</h2>
                <span className="text-lg font-bold text-brand-700 dark:text-brand-400">{t.priceLabel}</span>
              </div>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t.blurb}</p>
              <ul className="mt-4 flex-1 space-y-2">
                {t.includes.map((it) => (
                  <li key={it} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden /> {it}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                {t.mode === "oneoff" && t.sku ? (
                  <BuyButton sku={t.sku} label={`Start — ${t.priceLabel}`} />
                ) : (
                  <Link
                    href="/lawyer-referral"
                    className="block w-full rounded-lg bg-brand-600 py-3 text-center text-sm font-semibold text-white transition hover:bg-brand-700"
                  >
                    Request a free intake
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add-ons */}
        <div className="mt-14">
          <h2 className="text-xl font-bold tracking-tight">Add-ons</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-3">
            {ADDONS.map((a) => (
              <div key={a.slug} className="rounded-xl border border-slate-200 p-4 text-sm dark:border-slate-700">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900 dark:text-white">{a.name}</span>
                  <span className="text-slate-500">{a.priceUsd > 0 ? `$${a.priceUsd}` : "referral"}</span>
                </div>
                <p className="mt-1 text-slate-600 dark:text-slate-400">{a.blurb}</p>
              </div>
            ))}
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-16 max-w-2xl">
          <h2 className="text-2xl font-bold tracking-tight">Common questions</h2>
          <dl className="mt-6 space-y-6">
            {FAQS.map((f) => (
              <div key={f.question}>
                <dt className="font-semibold text-slate-900 dark:text-white">{f.question}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.answer}</dd>
              </div>
            ))}
          </dl>
        </div>

        <UplDisclaimer className="mt-14 max-w-3xl" />
      </Container>
    </Section>
  );
}
