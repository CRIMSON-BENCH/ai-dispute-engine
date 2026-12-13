import type { Metadata } from "next";
import Link from "next/link";
import { EvidenceTimelineBuilder } from "@/components/tools/EvidenceTimelineBuilder";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { SITE } from "@/lib/site";

const TITLE = "Evidence Organizer — build a dated fact timeline (free)";
const DESC =
  "Organize your receipts, messages, photos, and dates into a clean, chronological fact timeline — free, no account — then turn it into a verified demand letter in one click.";

export const metadata: Metadata = {
  title: TITLE,
  description: DESC,
  alternates: { canonical: `${SITE.url}/tools/evidence-organizer` },
  openGraph: { title: TITLE, description: DESC },
};

export default function EvidenceOrganizerPage() {
  return (
    <div className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">Evidence Organizer</h1>
        <p className="mt-3 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
          A strong dispute is a clear story in order. Lay out what happened and when, and we&apos;ll
          keep it in a clean, chronological timeline — then hand it straight to the letter that uses
          it. Organizing is free; nothing here calls AI.
        </p>

        <div className="mt-8">
          <EvidenceTimelineBuilder />
        </div>

        <div className="mt-10 rounded-2xl border border-slate-200 bg-slate-50 p-6 text-sm text-slate-600 dark:border-slate-700 dark:bg-slate-900/50 dark:text-slate-400">
          <p>
            Prefer to let the AI do it end-to-end? The{" "}
            <Link href="/tools/evidence-to-demand" className="font-medium text-brand-700 underline dark:text-brand-400">
              Evidence-to-Demand letter tool
            </Link>{" "}
            takes your timeline and writes a demand letter grounded in it — with verified citations,
            never invented law.
          </p>
        </div>

        <UplDisclaimer className="mt-10" />
      </div>
    </div>
  );
}
