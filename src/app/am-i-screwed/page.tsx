import type { Metadata } from "next";
import Link from "next/link";
import { ShieldCheck, ScanSearch, FileWarning, Chrome } from "lucide-react";
import { faqLd, howToLd, breadcrumbLd, jsonLdString } from "@crimson-bench/core/seo";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { SITE } from "@/lib/site";

const TITLE = "Am I Screwed? — AI contract analyzer that reads the fine print";
const DESC =
  "Paste any contract, lease, or agreement and see the clauses that can hurt you — auto-renewal, arbitration, waivers, indemnification — in plain English, with verified law. Free scan; full analysis $7.99.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${SITE.url}/am-i-screwed` },
  openGraph: { title: TITLE, description: DESC, url: `${SITE.url}/am-i-screwed` },
};

const CATCHES = [
  "Auto-renewal that locks you in unless you opt out",
  "Mandatory arbitration / class-action waivers",
  "“As-is” and liability waivers",
  "Indemnification — you covering their losses",
  "Non-compete / non-solicit limits on your work",
  "Hidden fees, penalties, and early-termination charges",
];

const STEPS = [
  { icon: ScanSearch, title: "Paste or select", body: "Drop in the contract text — or highlight it on any web page with the free Chrome extension." },
  { icon: FileWarning, title: "Free risk scan", body: "An instant, rule-based scan flags the usual traps. No AI, no cost, no account needed." },
  { icon: ShieldCheck, title: "Full AI analysis", body: "Unlock the AI review: each risky clause quoted, rated by severity, explained in plain English, with what to ask for instead — and any law it cites is verified." },
];

const FAQS = [
  { question: "Is this legal advice?", answer: `No. ${SITE.appName} is self-help software, not a law firm, and does not provide legal advice. It helps you understand a contract; for a binding opinion, consult a licensed attorney.` },
  { question: "What does the free version do?", answer: "The free scan is a rule-based keyword check that flags common risky clauses instantly — no AI and no account. The paid analysis runs the full AI review with quoted clauses, severity ratings, and negotiation suggestions." },
  { question: "Will it make up laws or cite fake cases?", answer: "No. Any statute the analysis cites is checked against a real source and removed if it can't be verified — we never invent law. See our Verified-Citation Standard." },
  { question: "Can it read a contract on a web page?", answer: "Yes. The free Chrome extension lets you highlight a contract on any page (a lease portal, a SaaS terms page) and analyze it in place." },
];

export default function AmIScrewedPage() {
  const crumbs = breadcrumbLd([
    { name: "Home", url: SITE.url },
    { name: "Am I Screwed?", url: `${SITE.url}/am-i-screwed` },
  ]);
  const how = howToLd({ name: "How to check a contract for risky clauses", steps: STEPS.map((s) => ({ name: s.title, text: s.body })) });

  return (
    <div className="bg-white dark:bg-slate-950">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(crumbs) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(how) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faqLd(FAQS)) }} />

      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-900/20 via-slate-950 to-slate-950" />
        <div className="relative mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Am I screwed?
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg leading-relaxed text-slate-300">
            Paste any contract, lease, or agreement. We show you the clauses that can hurt you — in
            plain English, with verified law, not guesses. Free scan in seconds; full AI analysis
            for $7.99.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link href="/tools/am-i-screwed" className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-teal-500">
              Check my contract — free scan
            </Link>
            <a href="#extension" className="inline-flex items-center gap-2 rounded-lg border border-slate-600 px-6 py-3.5 text-base font-medium text-slate-300 transition hover:border-slate-500 hover:text-white">
              <Chrome className="h-4 w-4" aria-hidden /> Get the Chrome extension
            </a>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-24">
        <div className="grid gap-8 sm:grid-cols-3">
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
      </section>

      {/* What it catches */}
      <section className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">What it catches</h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {CATCHES.map((c) => (
              <li key={c} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300">
                <FileWarning className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" aria-hidden />
                {c}
              </li>
            ))}
          </ul>
          <p className="mt-6 text-sm text-slate-600 dark:text-slate-400">
            Any law the full analysis cites is checked against a real source —{" "}
            <Link href="/verified" className="font-medium text-teal-700 underline dark:text-teal-400">
              see how we verify
            </Link>
            .
          </p>
        </div>
      </section>

      {/* Chrome extension */}
      <section id="extension" className="mx-auto max-w-4xl px-4 py-20 sm:px-6">
        <div className="rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-700 dark:bg-slate-900">
          <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400">
            <Chrome className="h-6 w-6" aria-hidden />
            <span className="text-sm font-semibold uppercase tracking-wide">Free Chrome extension (beta)</span>
          </div>
          <h2 className="mt-3 text-2xl font-bold tracking-tight">Analyze a contract on any page</h2>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            Reviewing a lease portal, a SaaS terms page, or an offer letter in your browser? Highlight
            the text, click the extension, and get the same verified analysis in place. Grab an API
            key from the developer page to connect it.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/developers" className="inline-flex items-center rounded-lg bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-500">
              Get your API key
            </Link>
            <Link href="/tools/am-i-screwed" className="inline-flex items-center rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-400 dark:border-slate-600 dark:text-slate-300">
              Or paste a contract here
            </Link>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">Questions</h2>
          <dl className="mt-10 space-y-6">
            {FAQS.map((f) => (
              <div key={f.question} className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
                <dt className="font-semibold text-slate-900 dark:text-white">{f.question}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{f.answer}</dd>
              </div>
            ))}
          </dl>
          <UplDisclaimer className="mt-10" />
        </div>
      </section>
    </div>
  );
}
