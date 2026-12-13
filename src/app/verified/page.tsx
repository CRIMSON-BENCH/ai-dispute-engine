import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, FileCheck2, Ban, Link2, Scale } from "lucide-react";
import { faqLd, howToLd, breadcrumbLd, jsonLdString } from "@crimson-bench/core/seo";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { SITE } from "@/lib/site";

const TITLE = "We never make up the law — the Verified-Citation Standard";
const DESC =
  "Every statute in an AI Dispute Engine letter is checked against a real source. Citations we " +
  "can't verify are removed, not invented. Here's exactly how our verification works.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${SITE.url}/verified` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE.url}/verified` },
};

// The real federal corpus the engine draws from (mirrors src/lib/citations/db.ts). Public,
// long-standing law with Cornell LII permalinks — the reader can click every one.
const FEDERAL = [
  {
    label: "FDCPA — debt validation",
    cite: "15 U.S.C. § 1692g",
    url: "https://www.law.cornell.edu/uscode/text/15/1692g",
    note: "Right to request validation of a debt within 30 days of first contact.",
  },
  {
    label: "FDCPA — prohibited practices",
    cite: "15 U.S.C. § 1692",
    url: "https://www.law.cornell.edu/uscode/text/15/1692",
    note: "Bars abusive, deceptive, and unfair debt-collection practices.",
  },
  {
    label: "FCRA — disputing inaccurate information",
    cite: "15 U.S.C. § 1681i",
    url: "https://www.law.cornell.edu/uscode/text/15/1681i",
    note: "Credit bureaus must investigate and correct disputed items.",
  },
  {
    label: "Magnuson-Moss Warranty Act",
    cite: "15 U.S.C. § 2301",
    url: "https://www.law.cornell.edu/uscode/text/15/2301",
    note: "Federal rules for consumer product warranties.",
  },
  {
    label: "FTC Act — unfair or deceptive acts",
    cite: "15 U.S.C. § 45",
    url: "https://www.law.cornell.edu/uscode/text/15/45",
    note: "Prohibits unfair or deceptive acts and practices in commerce.",
  },
];

const STEPS = [
  {
    icon: FileCheck2,
    title: "1 — Start from real law only",
    body: "Before the AI writes a word, we assemble the verified statutes for your state and your dispute from a curated source of real law — federal consumer statutes plus your state's own code. The model is told it may cite only these, exactly as written.",
  },
  {
    icon: Scale,
    title: "2 — Draft for your facts",
    body: "The AI writes your letter in plain, firm language tailored to what happened — using the verified citations where they fit, and stating the rule in plain words where no citation applies.",
  },
  {
    icon: Ban,
    title: "3 — Strip anything unverifiable",
    body: "A verification pass scans the finished letter for every statute-shaped citation. If one isn't in the verified set, it's removed and replaced with neutral wording. A fabricated statute can never reach you.",
  },
];

const FAQS = [
  {
    question: "What does “verified” mean here?",
    answer:
      "It means each statute cited in your letter was matched against a real, curated source of law before you saw it. If a citation can't be matched, it's removed and the letter states the rule in plain words instead. Verified means the citation is real and traceable — it does not mean the letter is legal advice.",
  },
  {
    question: "What happens if the AI tries to cite a law that doesn't fit?",
    answer:
      "Our verification layer replaces any citation that isn't in the verified set for your state and dispute with neutral wording such as “the applicable statute.” The claim stays; the fabricated citation does not.",
  },
  {
    question: "Which laws can you verify against?",
    answer:
      "Core federal consumer-protection statutes (FDCPA, FCRA, the Magnuson-Moss Warranty Act, and the FTC Act), security-deposit statutes for all 50 states and DC, and each state's own curated key statutes and consumer protections. Every federal citation links to its official text on Cornell's Legal Information Institute.",
  },
  {
    question: "Is a verified letter legal advice?",
    answer:
      "No. AI Dispute Engine is not a law firm and does not provide legal advice or represent you. We give you verified legal information and a letter you control. For advice about your specific situation, talk to a licensed attorney — and we'll help you find one.",
  },
  {
    question: "Why does this matter?",
    answer:
      "AI that invents citations is a real problem: in 2025 the Federal Trade Commission finalized an order under its Operation AI Comply against an AI legal service that claimed to substitute for a lawyer without evidence to back it up. We built the opposite — a system that can only cite law it can trace to a real source.",
  },
];

function Shell({ children }: { children: React.ReactNode }) {
  return <div className="bg-white dark:bg-slate-950">{children}</div>;
}

export default function VerifiedPage() {
  const crumbs = breadcrumbLd([
    { name: "Home", url: SITE.url },
    { name: "Verified-Citation Standard", url: `${SITE.url}/verified` },
  ]);
  const how = howToLd({
    name: "How AI Dispute Engine verifies every citation",
    steps: STEPS.map((s) => ({ name: s.title, text: s.body })),
  });

  return (
    <Shell>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(how) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd(FAQS)) }} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-900/20 via-slate-950 to-slate-950" />
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-sm font-medium text-teal-300">
            <ShieldCheck className="h-4 w-4" aria-hidden />
            The Verified-Citation Standard
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            We never make up the law.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
            Every statute in your letter is checked against a real source before you see it. If we
            can&apos;t verify a citation, we remove it and state the rule in plain words — we never
            invent one. That&apos;s the whole promise, and this page shows exactly how it works.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/disputes"
              className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-teal-500"
            >
              Start your free letter
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center rounded-lg border border-slate-600 px-6 py-3.5 text-base font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
            >
              See pricing
            </Link>
          </div>
        </div>
      </section>

      {/* How verification works */}
      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-24">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">How verification works</h2>
          <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
            Three steps stand between the AI and your letter. A citation that can&apos;t be traced to
            real law never survives them.
          </p>
        </div>
        <div className="mt-14 grid gap-8 sm:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.title}>
              <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-white">
                <s.icon className="h-6 w-6" aria-hidden />
              </div>
              <h3 className="mb-2 text-lg font-semibold">{s.title}</h3>
              <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">{s.body}</p>
            </div>
          ))}
        </div>
        <p className="mx-auto mt-12 max-w-3xl rounded-xl border border-green-200 bg-green-50 p-5 text-center text-sm text-slate-700 dark:border-green-900 dark:bg-green-950/30 dark:text-slate-300">
          Every finished letter comes with a <strong>Verified Citation Report</strong> — the exact
          statutes checked, each linked to its source, with the date it was checked. You can download
          it and keep it with your letter.
        </p>
      </section>

      {/* Why it matters */}
      <section className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Why this matters</h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            AI that invents citations isn&apos;t hypothetical. In 2025 the Federal Trade Commission
            finalized an order under its{" "}
            <a
              href="https://www.ftc.gov/industry/technology/artificial-intelligence"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-teal-700 underline dark:text-teal-400"
            >
              Operation AI Comply
            </a>{" "}
            against an AI legal service that claimed to be a substitute for a lawyer without evidence
            to back it up. A letter that cites a statute that doesn&apos;t exist — or doesn&apos;t say
            what the letter claims — can hurt your case instead of helping it.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            We built AI Dispute Engine the other way around. The AI can only reach for law we&apos;ve
            already verified, and anything it writes is checked again before it reaches you. When the
            law is on your side, we cite it precisely. When it isn&apos;t a clean fit, we say so in
            plain words rather than dress up a guess as a statute.
          </p>
        </div>
      </section>

      {/* The sources */}
      <section className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">The law we cite</h2>
        <p className="mt-4 text-lg text-slate-600 dark:text-slate-400">
          Core federal consumer-protection statutes apply in every state and link to their official
          text. On top of these, we add security-deposit statutes for all 50 states and DC, plus each
          state&apos;s own curated key statutes and consumer protections.
        </p>
        <ul className="mt-8 divide-y divide-slate-200 rounded-2xl border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
          {FEDERAL.map((f) => (
            <li key={f.cite} className="flex items-start gap-3 p-4">
              <Link2 className="mt-0.5 h-5 w-5 shrink-0 text-teal-600" aria-hidden />
              <div className="min-w-0">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">
                  {f.cite}
                  <span className="font-normal text-slate-500"> — {f.label}</span>
                </p>
                <p className="mt-0.5 text-sm text-slate-600 dark:text-slate-400">{f.note}</p>
                <a
                  href={f.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-block text-xs font-medium text-teal-700 underline dark:text-teal-400"
                >
                  View the official text ↗
                </a>
              </div>
            </li>
          ))}
        </ul>
      </section>

      {/* What verified means — and doesn't (UPL) */}
      <section className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            What &ldquo;verified&rdquo; means — and what it doesn&apos;t
          </h2>
          <div className="mt-6 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
              <h3 className="font-semibold text-green-700 dark:text-green-400">What it means</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>Every citation is real and traceable to an official source.</li>
                <li>Unverifiable citations are removed, not guessed.</li>
                <li>You get a downloadable report of exactly what was checked.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
              <h3 className="font-semibold text-slate-900 dark:text-white">What it doesn&apos;t mean</h3>
              <ul className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-400">
                <li>It is not legal advice and not a prediction of how your case will end.</li>
                <li>AI Dispute Engine is not a law firm and does not represent you.</li>
                <li>
                  For advice on your specific situation,{" "}
                  <Link href="/lawyer-referral" className="font-medium text-teal-700 underline dark:text-teal-400">
                    talk to a licensed attorney
                  </Link>
                  .
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="mx-auto max-w-3xl px-4 py-20 sm:px-6">
        <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
          Questions about verification
        </h2>
        <dl className="mt-10 space-y-6">
          {FAQS.map((f) => (
            <div key={f.question} className="rounded-2xl border border-slate-200 p-6 dark:border-slate-700">
              <dt className="font-semibold text-slate-900 dark:text-white">{f.question}</dt>
              <dd className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.answer}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* CTA */}
      <section className="bg-slate-950 text-white dark:bg-slate-900">
        <div className="mx-auto max-w-3xl px-4 py-20 text-center sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            A letter you can stand behind.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">
            Verified citations, in plain English, ready in minutes. Your first letter is free.
          </p>
          <Link
            href="/disputes"
            className="mt-8 inline-flex items-center justify-center rounded-lg bg-teal-600 px-8 py-4 text-base font-semibold text-white transition hover:bg-teal-500"
          >
            Start your free letter
          </Link>
        </div>
      </section>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <UplDisclaimer />
      </div>
    </Shell>
  );
}
