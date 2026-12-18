import Link from "next/link";
import { DISPUTES, CATEGORIES } from "@/lib/disputes";
import { DisputeCard } from "@/components/DisputeCard";
import { TestimonialCard } from "@/components/TestimonialCard";
import { DemoVideo } from "@/components/home/DemoVideo";
import { HomeTools } from "@/components/home/HomeTools";

const FEATURED_SLUGS = [
  "security-deposit",
  "credit-report",
  "lemon-law",
  "car-accident-demand",
  "wrongful-termination",
  "insurance-denial",
  "wage-theft",
  "landlord-repair",
];

const TESTIMONIALS = DISPUTES.filter((d) => d.testimonial).slice(0, 4);

const STEPS = [
  {
    number: "1",
    title: "Describe it once",
    description: "Tell us what happened, who it's with, your state, the amount, and your evidence. About 3 minutes, in plain English.",
  },
  {
    number: "2",
    title: "See your free snapshot",
    description: "Instantly: how many verified statutes apply, your small-claims venue, your deadline, and a free template letter — no account, no paid AI.",
  },
  {
    number: "3",
    title: "Draft, send, and escalate",
    description: "Generate a verified-citation demand letter, download a court-ready PDF packet, track your deadline, and line up your next move — all in one place.",
  },
];

const STATUTES = ["FCRA", "FDCPA", "DMCA", "HIPAA", "ADA", "TCPA", "CCPA", "FLSA", "UCC", "FOIA"];

export default function HomePage() {
  const featured = FEATURED_SLUGS.map((slug) => DISPUTES.find((d) => d.slug === slug)!);

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden bg-slate-950 text-white">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-teal-900/20 via-slate-950 to-slate-950" />
        <div className="relative mx-auto max-w-6xl px-4 pb-20 pt-24 sm:px-6 sm:pb-28 sm:pt-32">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="mb-4 inline-block rounded-full border border-teal-500/30 bg-teal-500/10 px-4 py-1.5 text-sm font-medium text-teal-400">
                First letter free — no credit card
              </p>
              <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
                Fight back
                <span className="block text-teal-400">and win.</span>
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-slate-300 sm:text-xl">
                Tell our AI what happened — in plain English. Get a professional
                demand letter that cites the right statutes for your state.
                Ready in minutes. Your first letter is free<span data-hide-in-app>; full letters from $12.99</span>.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/resolve"
                  className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-teal-500"
                >
                  Resolve my dispute
                  <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                  </svg>
                </Link>
                <Link
                  href="/disputes"
                  className="inline-flex items-center justify-center rounded-lg border border-slate-600 px-6 py-3.5 text-base font-medium text-slate-300 transition hover:border-slate-500 hover:text-white"
                >
                  Browse 38 types
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
                <span className="flex items-center gap-1.5">
                  <svg className="h-4 w-4 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  38 dispute types
                </span>
                <span className="flex items-center gap-1.5">
                  <svg className="h-4 w-4 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  State-specific statutes
                </span>
                <span data-hide-in-app className="flex items-center gap-1.5">
                  <svg className="h-4 w-4 text-teal-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                  Plans from $9.99/mo
                </span>
              </div>
            </div>

            {/* Interactive finder */}
            <div className="rounded-2xl border border-slate-700/50 bg-slate-900/80 p-6 shadow-2xl backdrop-blur sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <p className="text-sm font-semibold uppercase tracking-wider text-teal-400">
                  AI Dispute Finder
                </p>
                <span className="flex items-center gap-1.5 text-xs text-slate-400">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                  Live
                </span>
              </div>
              <p className="mb-3 text-sm font-medium text-slate-200">
                Describe your situation in your own words:
              </p>
              <div className="mb-4 rounded-lg border border-slate-700 bg-slate-800/50 p-4">
                <p className="text-sm italic text-slate-500">
                  &quot;My landlord won&apos;t return my security deposit after I
                  moved out three months ago...&quot;
                </p>
              </div>
              <Link
                href="/resolve"
                className="flex w-full items-center justify-center rounded-lg bg-teal-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-teal-500"
              >
                Start the guided flow
                <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
              <p className="mt-3 text-center text-xs text-slate-500">
                Or{" "}
                <Link href="/disputes" className="text-teal-400 underline underline-offset-2">
                  browse all 38 dispute types
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Price comparison banner — hidden in the iOS app (App Store Guideline 3.1.1) */}
      <section data-hide-in-app className="border-b border-slate-200 bg-teal-50 dark:border-slate-800 dark:bg-teal-950/30">
        <div className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-6 text-sm">
            <span className="font-semibold text-slate-700 dark:text-slate-300">How we compare:</span>
            <span className="flex items-center gap-2">
              <span className="font-bold text-teal-600 dark:text-teal-400">Pro $14.99/mo</span>
              <span className="text-slate-400">vs</span>
              <span className="text-slate-500 line-through">DoNotPay ~$36/mo</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="font-bold text-teal-600 dark:text-teal-400">Letter $12.99</span>
              <span className="text-slate-400">vs</span>
              <span className="text-slate-500 line-through">Template sites $10–40</span>
            </span>
            <span className="flex items-center gap-2">
              <span className="font-bold text-teal-600 dark:text-teal-400">Verified law</span>
              <span className="text-slate-400">vs</span>
              <span className="text-slate-500 line-through">Attorney $300+</span>
            </span>
          </div>
        </div>
      </section>

      {/* Statute badges */}
      <section className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
              Built on real law:
            </span>
            {STATUTES.map((s) => (
              <span
                key={s}
                className="rounded-md border border-slate-200 bg-white px-3 py-1 text-xs font-semibold text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Verified-Citation wedge — the differentiator: we never make up the law */}
      <section className="border-b border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full border border-green-200 bg-green-50 px-3 py-1 text-xs font-semibold text-green-700 dark:border-green-900 dark:bg-green-950/40 dark:text-green-400">
                <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                Verified-Citation Standard
              </p>
              <h2 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
                We never make up the law.
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
                Every statute in your letter is checked against a real source before you see it. If
                we can&apos;t verify a citation, we remove it and state the rule in plain words — we
                never invent one. Other AI legal tools have been penalized by regulators for
                overstating what they can do. We built the opposite.
              </p>
              <Link
                href="/verified"
                className="mt-6 inline-flex items-center font-semibold text-teal-600 transition hover:text-teal-500 dark:text-teal-400"
              >
                See how verification works
                <svg className="ml-1.5 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </Link>
            </div>
            <div className="rounded-2xl border border-green-200 bg-green-50 p-6 dark:border-green-900 dark:bg-green-950/30">
              <p className="text-sm font-semibold text-green-800 dark:text-green-300">
                Every letter ships with a Verified Citation Report
              </p>
              <ul className="mt-4 space-y-3">
                {[
                  "Each statute checked against its official source",
                  "Unverifiable citations removed — never guessed",
                  "Sources you can click, with the date checked",
                ].map((line) => (
                  <li key={line} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                    <svg className="mt-0.5 h-5 w-5 shrink-0 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                    {line}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      {/* Demo video + functional tools (Look lane) */}
      <DemoVideo />
      <HomeTools />

      <section id="how" className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-5xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Three steps. Sixty seconds.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
              No legal jargon, no appointments, no retainers.
            </p>
          </div>
          <div className="mt-16 grid gap-8 sm:grid-cols-3">
            {STEPS.map((step) => (
              <div key={step.number} className="text-center sm:text-left">
                <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-teal-600 text-lg font-bold text-white sm:mx-0">
                  {step.number}
                </div>
                <h3 className="mb-2 text-lg font-semibold">{step.title}</h3>
                <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {step.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Defendant-side front door — the wedge: competitors are plaintiff-only */}
      <section className="border-t border-slate-200 bg-slate-950 text-white dark:border-slate-800">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
          <div className="grid items-center gap-10 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-teal-400">Got a demand letter — or got sued?</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                You&apos;re on defense. Most tools ignore you.
              </h2>
              <p className="mt-4 text-lg leading-relaxed text-slate-300">
                Demand-letter generators arm the person coming after you. We help you
                <strong className="text-white"> respond</strong> — a firm, no-admissions reply,
                a read on what they&apos;ll do next, and a plain-English risk check, all grounded in
                verified law.
              </p>
              <Link
                href="/respond-to-demand-letter"
                className="mt-6 inline-flex items-center rounded-lg bg-teal-600 px-6 py-3.5 text-base font-semibold text-white transition hover:bg-teal-500"
              >
                Respond to a letter
                <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" /></svg>
              </Link>
            </div>
            <div className="grid gap-3">
              {[
                { href: "/tools/dispute-response", title: "Draft your response", desc: "No-admissions reply to a demand or collection letter." },
                { href: "/tools/response-predictor", title: "Predict their next move", desc: "See what's likely next — and draft your counter." },
                { href: "/tools/am-i-screwed", title: "“Am I screwed?” analyzer", desc: "Paste a contract or notice; get a risk read." },
              ].map((t) => (
                <Link
                  key={t.href}
                  href={t.href}
                  className="group rounded-xl border border-slate-700/60 bg-slate-900/60 p-4 transition hover:border-teal-500/60"
                >
                  <p className="text-sm font-semibold text-white group-hover:text-teal-400">{t.title}</p>
                  <p className="mt-1 text-xs text-slate-400">{t.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Featured disputes */}
      <section className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="mb-12 flex items-end justify-between">
            <div>
              <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Every fight you&apos;ve put off
              </h2>
              <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">
                Demand letters for the disputes real people actually face.
              </p>
            </div>
            <Link
              href="/disputes"
              className="hidden text-sm font-semibold text-teal-600 hover:text-teal-500 sm:block dark:text-teal-400"
            >
              Browse all 38 →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((d) => (
              <DisputeCard
                key={d.slug}
                slug={d.slug}
                title={d.shortTitle}
                description={d.description}
                icon={d.icon}
                category={d.category}
              />
            ))}
          </div>
          <div className="mt-8 text-center sm:hidden">
            <Link
              href="/disputes"
              className="text-sm font-semibold text-teal-600 dark:text-teal-400"
            >
              Browse all dispute types →
            </Link>
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              Real people. Real results.
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
              One letter can be worth thousands. Here&apos;s what happened when
              people stopped putting it off.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2">
            {TESTIMONIALS.map(
              (d) =>
                d.testimonial && (
                  <TestimonialCard
                    key={d.slug}
                    name={d.testimonial.name}
                    location={d.testimonial.location}
                    quote={d.testimonial.quote}
                    result={d.testimonial.result}
                    disputeType={d.shortTitle}
                  />
                )
            )}
          </div>
        </div>
      </section>

      {/* Full Fight Bundle spotlight */}
      <section className="border-t border-slate-200 bg-amber-50 dark:border-slate-800 dark:bg-amber-950/20">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <div className="grid items-center gap-8 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold text-amber-600 dark:text-amber-400">New: Full Fight Bundle</p>
              <h2 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                6 letters. 30 days. Total pressure.
              </h2>
              <p className="mt-4 text-slate-600 dark:text-slate-400">
                Six escalating letters over 30 days for $25 — a fraction of a single hour with a lawyer, and every citation is verified.
              </p>
              <Link
                href="/tools/full-fight"
                className="mt-6 inline-flex items-center rounded-lg bg-amber-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-amber-500"
              >
                See the Full Fight Bundle
                <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </Link>
            </div>
            <div className="rounded-xl border border-amber-200 bg-white p-6 dark:border-amber-800 dark:bg-slate-900">
              <div className="space-y-3">
                {[
                  { day: "Day 1", label: "Demand Letter", status: "Sent" },
                  { day: "Day 10", label: "Follow-Up Letter", status: "Escalated" },
                  { day: "Day 21", label: "Final Notice / Intent to Sue", status: "Final warning" },
                  { day: "Day 30", label: "FTC + CFPB + State AG Complaints", status: "Regulatory" },
                ].map((step) => (
                  <div key={step.day} className="flex items-center gap-4 rounded-lg bg-slate-50 px-4 py-3 dark:bg-slate-800">
                    <span className="w-16 text-xs font-bold text-amber-600 dark:text-amber-400">{step.day}</span>
                    <span className="flex-1 text-sm font-medium">{step.label}</span>
                    <span className="text-xs text-slate-500">{step.status}</span>
                  </div>
                ))}
              </div>
              <div className="mt-4 text-center">
                <span className="text-2xl font-bold text-amber-600">$25</span>
                <span className="ml-2 text-sm text-slate-400 line-through">$300+ with a lawyer</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tools & Add-ons */}
      <section className="bg-white dark:bg-slate-950">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6 sm:py-28">
          <div className="text-center">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
              More than just letters
            </h2>
            <p className="mx-auto mt-4 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
              Free tools and premium add-ons to help you win your dispute from start to finish.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/tools/settlement-calculator" className="group rounded-2xl border border-slate-200 p-6 transition-colors hover:border-teal-600 dark:border-slate-700 dark:hover:border-teal-500">
              <span className="text-2xl">🧮</span>
              <h3 className="mt-3 font-semibold group-hover:text-teal-600 dark:group-hover:text-teal-400">Settlement Calculator</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Free — estimate what your case is worth</p>
            </Link>
            <Link href="/tools/court-filing" className="group rounded-2xl border border-slate-200 p-6 transition-colors hover:border-teal-600 dark:border-slate-700 dark:hover:border-teal-500">
              <span className="text-2xl">📋</span>
              <h3 className="mt-3 font-semibold group-hover:text-teal-600 dark:group-hover:text-teal-400">Court Filing Kit</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">$50 — pre-filled forms for your state</p>
            </Link>
            <Link href="/tools/attorney-review" className="group rounded-2xl border border-slate-200 p-6 transition-colors hover:border-teal-600 dark:border-slate-700 dark:hover:border-teal-500">
              <span className="text-2xl">👨‍⚖️</span>
              <h3 className="mt-3 font-semibold group-hover:text-teal-600 dark:group-hover:text-teal-400">Attorney Review</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">$65 — real lawyer reviews your letter</p>
            </Link>
            <Link href="/business" className="group rounded-2xl border border-slate-200 p-6 transition-colors hover:border-teal-600 dark:border-slate-700 dark:hover:border-teal-500">
              <span className="text-2xl">🏢</span>
              <h3 className="mt-3 font-semibold group-hover:text-teal-600 dark:group-hover:text-teal-400">Business Plan</h3>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">$49/mo — unlimited letters for your team</p>
            </Link>
          </div>
        </div>
      </section>

      {/* SEO content links */}
      <section className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <h2 className="text-center text-2xl font-bold">Free resources</h2>
          <p className="mx-auto mt-2 max-w-lg text-center text-sm text-slate-500 dark:text-slate-400">
            Thousands of pages of free legal information to help you understand your rights.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Link href="/guides" className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-teal-500">
              <h3 className="font-semibold">State Guides</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Small claims court guides for all 50 states</p>
            </Link>
            <Link href="/guides/how-to-sue" className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-teal-500">
              <h3 className="font-semibold">How to Sue Any Company</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Step-by-step guides for 100+ companies</p>
            </Link>
            <Link href="/blog" className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-teal-500">
              <h3 className="font-semibold">Blog &amp; Guides</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">Expert articles on disputes, rights, and legal tips</p>
            </Link>
            <Link href="/glossary" className="rounded-xl border border-slate-200 bg-white p-5 transition-colors hover:border-teal-600 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-teal-500">
              <h3 className="font-semibold">Legal Glossary</h3>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">100+ legal terms explained in plain English</p>
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="bg-slate-950 text-white dark:bg-slate-900">
        <div className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 sm:py-28">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Stop putting it off.
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-lg text-slate-300">
            Your first letter is free. No credit card, no subscription.
            Just tell us what happened.
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link
              href="/resolve"
              className="inline-flex items-center justify-center rounded-lg bg-teal-600 px-8 py-4 text-base font-semibold text-white transition hover:bg-teal-500"
            >
              Resolve my dispute
              <svg className="ml-2 h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
            <Link
              href="/pricing"
              className="text-sm font-medium text-slate-400 underline underline-offset-4 transition hover:text-white"
            >
              See pricing &amp; plans
            </Link>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="border-t border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-4xl px-4 py-6 sm:px-6">
          <p className="text-center text-xs text-slate-400">
            AI Dispute Engine is not a law firm and does not provide legal advice. All documents are for informational
            purposes only. For legal advice, consult a licensed attorney in your jurisdiction.
          </p>
        </div>
      </section>
    </>
  );
}
