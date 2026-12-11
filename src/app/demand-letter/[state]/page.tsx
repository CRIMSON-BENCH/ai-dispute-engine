import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Section, Button } from "@crimson-bench/core/ui";
import { howToLd, faqLd, breadcrumbLd, jsonLdString } from "@crimson-bench/core/seo";
import { STATES } from "@/lib/states";
import { STATE_STATUTES } from "@/lib/statutes";
import { SITE } from "@/lib/site";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { StateUplNotice } from "@/components/legal/StateUplNotice";

export function generateStaticParams() {
  return STATES.map((s) => ({ state: s.slug }));
}

function findState(slug: string) {
  return STATES.find((s) => s.slug === slug);
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ state: string }>;
}): Promise<Metadata> {
  const { state } = await params;
  const st = findState(state);
  if (!st) return {};
  return {
    title: `${st.name} Demand Letter Template (Free) — Statutes, Deadlines & How to Send`,
    description: `How to write and send a demand letter in ${st.name}: the real state statutes, small-claims limit (${st.smallClaimsLimit.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 })}), filing fees, and deadlines. Free preview; AI-written full version with verified citations.`,
    alternates: { canonical: `${SITE.url}/demand-letter/${st.slug}` },
  };
}

export default async function StateDemandLetterPage({
  params,
}: {
  params: Promise<{ state: string }>;
}) {
  const { state } = await params;
  const st = findState(state);
  if (!st) notFound();
  const sd = STATE_STATUTES[st.abbreviation];
  const money = (n: number) =>
    n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

  const facts: { label: string; value: string }[] = [
    { label: "Small-claims limit", value: money(st.smallClaimsLimit) },
    { label: "Filing fee", value: st.filingFeeRange },
    { label: "Court", value: st.courtName },
    { label: "Statute of limitations", value: st.statuteOfLimitations },
    { label: "Lawyers allowed in small claims", value: st.lawyersAllowed ? "Yes" : "No" },
    { label: "Online filing", value: st.onlineFilingAvailable ? "Available" : "Not available" },
  ];
  if (sd) {
    facts.push({
      label: "Security-deposit return",
      value: `${sd.returnDeadlineDays} days · up to ${sd.maxDamagesMultiplier} damages`,
    });
  }

  const steps = [
    { name: "State your claim and the amount", text: `Identify what you're owed and the exact dollar amount, which must be within ${st.name}'s small-claims limit of ${money(st.smallClaimsLimit)} to use small claims later.` },
    { name: "Cite the right law", text: `Reference the ${st.name} statute that applies${sd ? ` — e.g. ${sd.relevantCode} for security deposits` : ""}. Our generator cites only verified statutes.` },
    { name: "Set a firm deadline", text: "Give a clear deadline (commonly 10–14 days) and state what happens if it passes." },
    { name: "Send it so you can prove delivery", text: "Mail it certified with return receipt, and keep a copy for your records." },
    { name: "Escalate if ignored", text: `If there's no response, you can file in ${st.courtName} (filing fee ${st.filingFeeRange}).` },
  ];

  const faqs = [
    {
      question: `What is the small-claims limit in ${st.name}?`,
      answer: `${st.name}'s small-claims limit is ${money(st.smallClaimsLimit)}. Claims above that go to a higher court. The filing fee is typically ${st.filingFeeRange}, filed in ${st.courtName}.`,
    },
    {
      question: `How long do I have to act in ${st.name}?`,
      answer: `${st.name}'s statute of limitations is ${st.statuteOfLimitations}. A demand letter does not pause that clock, so don't wait — and verify your specific deadline with a licensed attorney.`,
    },
    {
      question: sd ? `How long does my landlord have to return my deposit in ${st.name}?` : `Do I need a lawyer to send a demand letter in ${st.name}?`,
      answer: sd
        ? `Under ${sd.relevantCode}, a ${st.name} landlord must return the deposit within ${sd.returnDeadlineDays} days, and may owe up to ${sd.maxDamagesMultiplier} damages for wrongful withholding.`
        : `No. A demand letter is self-help — you send it yourself. ${SITE.appName} is not a law firm and does not provide legal advice.`,
    },
  ];

  const breadcrumb = breadcrumbLd([
    { name: "Home", url: SITE.url },
    { name: "Demand letters", url: `${SITE.url}/demand-letter` },
    { name: st.name, url: `${SITE.url}/demand-letter/${st.slug}` },
  ]);
  const how = howToLd({ name: `How to send a demand letter in ${st.name}`, steps });
  const faq = faqLd(faqs);

  return (
    <Section className="bg-white dark:bg-slate-950">
      <Container className="py-12 sm:py-16">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(breadcrumb) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(how) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLdString(faq) }} />

        <nav className="mb-6 flex items-center gap-2 text-sm text-slate-500">
          <Link href="/" className="hover:text-slate-700 dark:hover:text-slate-300">Home</Link>
          <span>/</span>
          <Link href="/demand-letter" className="hover:text-slate-700 dark:hover:text-slate-300">Demand letters</Link>
          <span>/</span>
          <span className="text-slate-900 dark:text-white">{st.name}</span>
        </nav>

        <article className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            {st.name} demand letter template
          </h1>
          {/* Answer-first intro (SEO playbook §4) with this state's real data. */}
          <p className="mt-4 text-lg leading-relaxed text-slate-700 dark:text-slate-300">
            To send a demand letter in {st.name}, state your claim and the exact amount, cite the
            {sd ? ` right statute (for a security deposit, ${sd.relevantCode}),` : " applicable state law,"}{" "}
            set a firm deadline, and mail it certified. Claims up to {money(st.smallClaimsLimit)} can
            then go to {st.courtName} (filing fee {st.filingFeeRange}). {st.name}&apos;s statute of
            limitations is {st.statuteOfLimitations}.
          </p>

          <div className="mt-8">
            <Button href="/tools/demand-letter" variant="primary">
              Generate a {st.name} demand letter →
            </Button>
          </div>

          {/* The unique, per-state data (SEO playbook §5 anti-thin: real numbers no sibling has). */}
          <h2 className="mt-12 text-2xl font-bold tracking-tight">Key {st.name} rules</h2>
          <dl className="mt-4 grid gap-px overflow-hidden rounded-xl border border-slate-200 bg-slate-200 sm:grid-cols-2 dark:border-slate-700 dark:bg-slate-700">
            {facts.map((f) => (
              <div key={f.label} className="bg-white p-4 dark:bg-slate-900">
                <dt className="text-xs uppercase tracking-wide text-slate-500">{f.label}</dt>
                <dd className="mt-1 font-semibold text-slate-900 dark:text-white">{f.value}</dd>
              </div>
            ))}
          </dl>

          {st.keyStatutes.length > 0 && (
            <>
              <h2 className="mt-12 text-2xl font-bold tracking-tight">Verified {st.name} statutes</h2>
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                Our generator cites only real statutes like these — never an invented citation.
              </p>
              <ul className="mt-4 list-disc space-y-1 pl-6 text-slate-700 dark:text-slate-300">
                {st.keyStatutes.map((ks) => (
                  <li key={ks}>{ks}</li>
                ))}
              </ul>
            </>
          )}

          <h2 className="mt-12 text-2xl font-bold tracking-tight">How to send one in {st.name}</h2>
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

          <StateUplNotice state={st.name} className="mt-12" />
          <UplDisclaimer className="mt-4" />
        </article>
      </Container>
    </Section>
  );
}
