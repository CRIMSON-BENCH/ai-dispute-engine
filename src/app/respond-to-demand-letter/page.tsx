import type { Metadata } from "next";
import Link from "next/link";
import { Container, Section, Button } from "@crimson-bench/core/ui";
import { howToLd, faqLd, jsonLdString } from "@crimson-bench/core/seo";
import { SITE } from "@/lib/site";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";

// The defendant toolkit — the wedge competitors miss: they arm the person suing you, not you.
const DEFENDANT_TOOLS = [
  {
    href: "/tools/dispute-response",
    title: "Draft your response",
    desc: "A firm, no-admissions reply to a demand or collection letter.",
  },
  {
    href: "/tools/response-predictor",
    title: "Predict their next move",
    desc: "Paste what they sent back; see what's likely next and draft your counter.",
  },
  {
    href: "/tools/am-i-screwed",
    title: "“Am I screwed?” analyzer",
    desc: "Paste a contract or notice; get a plain-English read on the risky parts.",
  },
];

export const metadata: Metadata = {
  title: "How to Respond to a Demand Letter (Without Making It Worse)",
  description:
    "Got a demand letter or collection notice? Here's exactly how to respond, what NOT to do, and how to protect your position — plus an AI tool that drafts your response in minutes.",
  alternates: { canonical: `${SITE.url}/respond-to-demand-letter` },
};

const steps = [
  { name: "Don't ignore it — but don't panic", text: "A demand letter is not a lawsuit. You usually have time to respond, but ignoring it can lead to a filing. Note any stated deadline." },
  { name: "Don't admit anything", text: "Never say or write anything that admits liability or promises to pay. Your first response should reserve all your rights." },
  { name: "Figure out if the claim is even valid", text: "Is the amount right? Is it within the statute of limitations? For a debt, you can demand validation before paying a cent." },
  { name: "Respond in writing", text: "Put your response in writing, state your position, make no admissions, and request that all further communication be in writing." },
  { name: "Keep every record", text: "Save the letter, your response, and proof of delivery. If it ever goes to court, this paper trail is your case." },
];

const faqs = [
  {
    question: "Do I have to respond to a demand letter?",
    answer:
      "You're not legally required to respond to most demand letters, but a calm, written response that makes no admissions is usually smart — it protects your position and can head off a lawsuit.",
  },
  {
    question: "What should I NOT say in my response?",
    answer:
      "Don't admit fault, don't promise to pay, don't apologize in a way that accepts liability, and don't threaten. State your position, reserve your rights, and ask for everything in writing.",
  },
  {
    question: "Can I negotiate instead of fighting?",
    answer:
      "Yes. Many disputes settle after the first exchange. You can respond with a counter-offer while still reserving your rights and admitting nothing.",
  },
  {
    question: "Is this legal advice?",
    answer: `No. ${SITE.appName} is self-help software, not a law firm, and does not provide legal advice. For anything complex or high-value, consult a licensed attorney.`,
  },
];

export default function RespondToDemandLetter() {
  const how = howToLd({ name: "How to respond to a demand letter", steps });
  const faq = faqLd(faqs);
  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-12 sm:py-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(how) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faq) }} />

        <article className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            How to respond to a demand letter
          </h1>
          {/* Answer-first intro (SEO playbook §4). */}
          <p className="mt-4 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
            If you&apos;ve received a demand letter, the right move is a calm, written response that
            makes <strong>no admissions</strong>, reserves your rights, and asks for everything in
            writing. A demand letter is not a lawsuit — you usually have time — but ignoring it, or
            admitting something you shouldn&apos;t, can make things worse.
          </p>

          <div className="mt-8">
            <Button href="/tools/dispute-response" variant="primary">
              Draft my response now →
            </Button>
          </div>

          {/* Defendant-side front door — the wedge: most tools arm the person suing you, not you. */}
          <div className="mt-8 rounded-2xl border border-brand-200 bg-brand-50 p-6 dark:border-brand-800 dark:bg-brand-950/30">
            <p className="text-sm font-semibold text-brand-700 dark:text-brand-300">
              You&apos;re on defense — and most tools ignore you.
            </p>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Demand-letter generators arm the person coming after you. We help you respond — with
              verified law, never guesses.
            </p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {DEFENDANT_TOOLS.map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  className="group rounded-xl border border-slate-200 bg-white p-4 transition hover:border-brand-400 dark:border-slate-700 dark:bg-slate-900"
                >
                  <p className="text-sm font-semibold text-slate-900 group-hover:text-brand-700 dark:text-white dark:group-hover:text-brand-300">
                    {t.title}
                  </p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">{t.desc}</p>
                </Link>
              ))}
            </div>
          </div>

          <h2 className="mt-12 text-2xl font-bold tracking-tight">The 5 steps</h2>
          <ol className="mt-4 space-y-4">
            {steps.map((s, i) => (
              <li key={s.name} className="flex gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-600 text-xs font-bold text-white">
                  {i + 1}
                </span>
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">{s.name}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{s.text}</p>
                </div>
              </li>
            ))}
          </ol>

          <h2 className="mt-12 text-2xl font-bold tracking-tight">Common questions</h2>
          <dl className="mt-4 space-y-6">
            {faqs.map((f) => (
              <div key={f.question}>
                <dt className="font-semibold text-slate-900 dark:text-white">{f.question}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.answer}</dd>
              </div>
            ))}
          </dl>

          <UplDisclaimer className="mt-12" />
        </article>
      </Container>
    </Section>
  );
}
