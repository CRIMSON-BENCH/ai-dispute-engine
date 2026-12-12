"use client";

import { CalendarClock, AlarmClock } from "lucide-react";
import { computeTimeline, buildIcs } from "@/lib/deadlines";

function fmt(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

/**
 * Deadline & statute-of-limitations timeline, stapled to a generated letter. Every number comes
 * from the app's verified per-state data. The .ics reminder is the portable, zero-dependency form
 * of agentic follow-up: the user's calendar nudges them before the response window closes.
 * Informational timeline — not legal advice; exact deadlines depend on the facts and the court.
 */
export function DeadlineTimeline({
  state,
  category,
  title,
}: {
  state?: string;
  category?: string;
  title: string;
}) {
  const t = computeTimeline({ state, category });

  function addReminder() {
    const ics = buildIcs({
      title: `Dispute response deadline — ${title}`,
      description: `Give the recipient until this date to respond before escalating. From AI Dispute Engine.`,
      dateISO: t.responseByISO,
    });
    try {
      const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "dispute-deadline.ics";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      /* ignore */
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
        <CalendarClock className="h-5 w-5 text-brand-600" aria-hidden />
        Your deadlines &amp; timeline
      </div>

      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Respond by</p>
          <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">{fmt(t.responseByISO)}</p>
          <p className="mt-1 text-xs text-slate-500">
            {t.depositReturnDays
              ? `${t.responseDays}-day return window${t.recognized ? ` in ${t.stateName}` : ""}.`
              : `A ${t.responseDays}-day window to respond to your demand.`}
          </p>
        </div>
        <div className="rounded-xl bg-slate-50 p-4 dark:bg-slate-800/50">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Statute of limitations
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900 dark:text-white">
            {t.statuteOfLimitations ?? "Varies by claim and state"}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {t.recognized ? `${t.stateName} — the window to file suit.` : "Confirm your state's window."}
          </p>
        </div>
      </div>

      {t.smallClaims && (
        <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
          If it goes unanswered, small-claims in <strong>{t.stateName}</strong> handles up to{" "}
          <strong>${t.smallClaims.limit.toLocaleString()}</strong> ({t.smallClaims.court}; filing{" "}
          {t.smallClaims.filingFee}
          {t.smallClaims.onlineFiling ? "; online filing available" : ""}).
        </p>
      )}

      <button
        onClick={addReminder}
        className="mt-4 inline-flex items-center gap-2 rounded-lg border border-brand-300 bg-white px-4 py-2 text-sm font-semibold text-brand-700 transition hover:border-brand-400 hover:bg-brand-50 dark:border-brand-700 dark:bg-slate-900 dark:text-brand-300"
      >
        <AlarmClock className="h-4 w-4" aria-hidden />
        Add deadline reminder (.ics)
      </button>

      <p className="mt-3 text-xs text-slate-400">
        Informational timeline from verified state data — not legal advice. Confirm exact deadlines
        with your court or a licensed attorney.
      </p>
    </div>
  );
}
