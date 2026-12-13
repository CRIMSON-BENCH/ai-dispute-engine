"use client";

import { useState } from "react";
import Link from "next/link";
import { ShieldCheck, Download } from "lucide-react";

export interface CitationReportMeta {
  verified: string[];
  removed: string[];
  allVerified: boolean;
  checkedAt?: string;
  sources: { label: string; citation: string; url?: string; note?: string }[];
}

const STANDARD =
  "Every statute cited in this letter was checked against a real source. Any citation we could " +
  "not verify was removed and replaced with neutral wording — we never invent law.";

function fmt(iso?: string): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleString("en-US", {
    year: "numeric", month: "short", day: "numeric", hour: "numeric", minute: "2-digit",
  });
}

/**
 * The Verified Citation Report — the proof stapled to every generated letter. Shows exactly which
 * statutes were verified against a real source, which (if any) were stripped, when it was checked,
 * and links to the public methodology. This is the market wedge made auditable: we never make up
 * the law. (Verified legal information, not legal advice — AI Dispute Engine is not a law firm.)
 */
export function CitationReport({ meta }: { meta: CitationReportMeta }) {
  const [copied, setCopied] = useState(false);
  const checked = fmt(meta.checkedAt);

  function buildReport(): string {
    const lines: string[] = [];
    lines.push("VERIFIED CITATION REPORT — AI Dispute Engine");
    if (checked) lines.push(`Checked against source: ${checked}`);
    lines.push("");
    lines.push(STANDARD);
    lines.push("");
    if (meta.sources.length) {
      lines.push("Verified against these sources:");
      for (const s of meta.sources) {
        lines.push(`- ${s.citation}${s.label ? ` — ${s.label}` : ""}${s.url ? ` (${s.url})` : ""}`);
        if (s.note) lines.push(`    ${s.note}`);
      }
    } else {
      lines.push(
        "No specific statute was cited — the letter states the applicable rule in general terms " +
          "rather than risk an unverified citation.",
      );
    }
    if (meta.removed.length) {
      lines.push("");
      lines.push(
        `${meta.removed.length} citation(s) could not be verified and were removed, replaced with neutral wording.`,
      );
    }
    lines.push("");
    lines.push(
      "AI Dispute Engine provides verified legal information, not legal advice, and is not a law " +
        "firm. How we verify: https://www.aidisputeengine.com/verified",
    );
    return lines.join("\n");
  }

  function download() {
    try {
      const blob = new Blob([buildReport()], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "verified-citation-report.txt";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="mt-5 rounded-lg border border-green-200 bg-green-50 p-4 dark:border-green-900 dark:bg-green-950/30">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-green-800 dark:text-green-300">
          <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden />
          Verified Citation Report
        </div>
        <button
          onClick={download}
          className="inline-flex shrink-0 items-center gap-1 text-xs font-medium text-green-800 hover:underline dark:text-green-300"
        >
          <Download className="h-3.5 w-3.5" aria-hidden />
          {copied ? "Downloaded" : "Download report"}
        </button>
      </div>

      <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
        {meta.allVerified
          ? "Every statute cited below was checked against a real source."
          : "Only citations we could verify against a real source were kept."}{" "}
        {checked && <span className="text-slate-500 dark:text-slate-400">Checked {checked}.</span>}
      </p>

      {meta.sources.length > 0 ? (
        <ul className="mt-2 space-y-1 text-sm text-slate-700 dark:text-slate-300">
          {meta.sources.map((s) => (
            <li key={s.citation}>
              <span className="font-medium">{s.citation}</span>
              {s.label ? ` — ${s.label}` : ""}{" "}
              {s.url && (
                <a
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-brand-700 underline dark:text-brand-400"
                >
                  source
                </a>
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          No specific statute was cited — the letter states the rule in general terms rather than
          risk an unverified citation.
        </p>
      )}

      {meta.removed.length > 0 && (
        <p className="mt-2 text-xs text-amber-700 dark:text-amber-400">
          {meta.removed.length} unverifiable citation(s) were removed and replaced with neutral
          wording.
        </p>
      )}

      <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
        <Link href="/verified" className="font-medium text-brand-700 underline dark:text-brand-400">
          How we verify the law
        </Link>{" "}
        — we never make up citations.
      </p>
    </div>
  );
}
