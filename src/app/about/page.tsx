import type { Metadata } from "next";
import { Container, Section } from "@crimson-bench/core/ui";

export const metadata: Metadata = {
  title: "About AI Dispute Engine",
  description:
    "AI Dispute Engine generates legal-weight demand letters that cite the right statutes for 38 dispute types. No attorney required.",
};

const statutes = ["FCRA", "FDCPA", "DMCA", "HIPAA", "ADA", "TCPA", "CCPA", "FLSA", "UCC", "FOIA"];

export default function AboutPage() {
  return (
    <>
      <Section>
        <Container className="max-w-3xl">
          <div className="text-xs font-mono uppercase tracking-widest text-brand-600 dark:text-brand-400 mb-2">
            Company
          </div>
          <h1 className="text-4xl font-semibold tracking-tight">
            Legal-weight demand letters for people who can&apos;t afford a lawyer.
          </h1>
          <p className="mt-4 text-slate-600 dark:text-slate-400 text-lg leading-relaxed">
            AI Dispute Engine generates professional demand letters that cite the right statutes, name
            the right violations, and are formatted for delivery by certified mail or small claims
            court. 38 dispute types. Every U.S. state. No attorney required.
          </p>
        </Container>
      </Section>

      <Section className="py-6">
        <Container>
          <div className="flex flex-wrap gap-2">
            {statutes.map((s) => (
              <span
                key={s}
                className="rounded-full border border-slate-200 dark:border-slate-700 px-3 py-1 text-xs font-mono font-semibold text-brand-700 dark:text-brand-400"
              >
                {s}
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">
            Federal statutes cited in every applicable letter
          </p>
        </Container>
      </Section>

      <Section>
        <Container className="max-w-3xl prose-brand">
          <h2>Why we built this</h2>
          <p>
            Most people lose disputes with landlords, employers, credit bureaus, and insurers not
            because they don&apos;t have a case — but because they don&apos;t know how to write a
            letter that makes the other side take them seriously. A demand letter that cites FCRA
            § 623, FDCPA § 809, or the right state tenant protection statute is a fundamentally
            different document from one that doesn&apos;t. We built AI Dispute Engine to give that
            power to anyone willing to spend 3 minutes on a form.
          </p>
          <h2>What we cover</h2>
          <p>
            Security deposits, credit report errors, lemon law claims, car accident demand letters,
            wrongful termination, insurance denials, wage theft, landlord repair failures, HOA
            disputes, identity theft, data breaches, and more. 38 dispute types in total — covering
            the situations where a well-written letter matters most. Every letter includes a statute
            citation report verified against current law.
          </p>
          <h2>How it works</h2>
          <p>
            Answer a short guided form — about 3 minutes. We ask who, what, and what outcome you
            want, in plain English. Our AI generates a professional demand letter citing the
            applicable federal and state statutes for your situation and jurisdiction. Download a
            court-ready PDF packet and send it by certified mail, email, or upload it directly to
            your dispute platform.
          </p>
        </Container>
      </Section>
    </>
  );
}
