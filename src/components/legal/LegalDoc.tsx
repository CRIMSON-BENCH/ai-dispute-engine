import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { legalPage, LEGAL_VERSION } from "@/lib/legal";
import { renderMarkdown } from "@/lib/markdown";
import { UplDisclaimer } from "./UplDisclaimer";

export function legalMetadata(slug: string): Metadata {
  const p = legalPage(slug);
  return {
    title: p?.title ?? "Legal",
    description: `${p?.title ?? "Legal"} for AI Dispute Engine.`,
  };
}

/** Renders one of the six shared legal pages from @crimson-bench/core/legal + the UPL rider. */
export function LegalDoc({ slug }: { slug: string }) {
  const page = legalPage(slug);
  if (!page) notFound();
  return (
    <div className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        {renderMarkdown(page.markdown)}
        <p className="mt-10 text-xs text-slate-400">Last updated: {LEGAL_VERSION}</p>
        <UplDisclaimer className="mt-6" />
      </div>
    </div>
  );
}
