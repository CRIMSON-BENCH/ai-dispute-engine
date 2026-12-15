"use client";

import { useMemo, useState } from "react";
import { Plus, Trash2, Copy, Download, ArrowRight } from "lucide-react";

interface Item {
  id: number;
  date: string; // YYYY-MM-DD
  text: string;
  ref: string; // optional amount / receipt no. / reference
}

let seq = 1;

// Free, AI-free evidence organizer: structure your receipts, messages, and dates into a clean,
// chronological fact timeline, then hand it straight to the Evidence-to-Demand letter tool (which
// is where the paid AI runs). Nothing here calls AI — it only organizes what you type.
export function EvidenceTimelineBuilder() {
  const [items, setItems] = useState<Item[]>([{ id: seq++, date: "", text: "", ref: "" }]);
  const [copied, setCopied] = useState(false);

  const add = () => setItems((p) => [...p, { id: seq++, date: "", text: "", ref: "" }]);
  const remove = (id: number) => setItems((p) => (p.length > 1 ? p.filter((i) => i.id !== id) : p));
  const set = (id: number, k: keyof Item, v: string) =>
    setItems((p) => p.map((i) => (i.id === id ? { ...i, [k]: v } : i)));

  const sorted = useMemo(
    () =>
      [...items]
        .filter((i) => i.text.trim())
        .sort((a, b) => (a.date || "9999").localeCompare(b.date || "9999")),
    [items],
  );

  const timelineText = useMemo(
    () =>
      sorted
        .map((i) => {
          const d = i.date ? i.date : "(no date)";
          const ref = i.ref.trim() ? ` (${i.ref.trim()})` : "";
          return `${d} — ${i.text.trim()}${ref}`;
        })
        .join("\n"),
    [sorted],
  );

  function copy() {
    navigator.clipboard?.writeText(timelineText).then(
      () => {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      },
      () => {},
    );
  }

  function downloadIndex() {
    const body =
      "EVIDENCE INDEX — chronological\n\n" +
      sorted.map((i, n) => `${n + 1}. ${i.date || "(no date)"} — ${i.text.trim()}${i.ref.trim() ? ` (${i.ref.trim()})` : ""}`).join("\n") +
      "\n\nOrganized with AI Dispute Engine. Attach your supporting documents in this order.";
    try {
      const blob = new Blob([body], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "evidence-index.txt";
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      /* ignore */
    }
  }

  function useInLetter() {
    try {
      localStorage.setItem(
        "ade_prefill_evidence-to-demand",
        JSON.stringify({ evidence: timelineText }),
      );
    } catch {
      /* ignore */
    }
    window.location.href = "/tools/evidence-to-demand";
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-800";

  return (
    {/* data-ios-keep: the user's evidence/timeline (dispute dollar amounts, damages) must not
        be hidden by the iOS free-companion price scrubber. */}
    <div data-ios-keep className="grid gap-8 lg:grid-cols-2">
      {/* Builder */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">Add your evidence</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
          One item per row. Add the date where you can — dates make your timeline far stronger.
        </p>
        <div className="mt-4 space-y-3">
          {items.map((i) => (
            <div key={i.id} className="rounded-xl border border-slate-200 p-3 dark:border-slate-700">
              <div className="flex gap-2">
                <input
                  type="date"
                  className={inputCls + " max-w-[9.5rem]"}
                  value={i.date}
                  onChange={(e) => set(i.id, "date", e.target.value)}
                  aria-label="Date"
                />
                <input
                  className={inputCls}
                  placeholder="Reference / amount (optional)"
                  value={i.ref}
                  onChange={(e) => set(i.id, "ref", e.target.value)}
                />
                <button
                  onClick={() => remove(i.id)}
                  className="shrink-0 rounded-lg px-2 text-slate-400 hover:text-red-500"
                  aria-label="Remove item"
                >
                  <Trash2 className="h-4 w-4" aria-hidden />
                </button>
              </div>
              <input
                className={inputCls + " mt-2"}
                placeholder="What happened? e.g. Paid deposit; Texted asking for refund, no reply"
                value={i.text}
                onChange={(e) => set(i.id, "text", e.target.value)}
              />
            </div>
          ))}
        </div>
        <button
          onClick={add}
          className="mt-4 inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:border-brand-400 dark:border-slate-600 dark:text-slate-300"
        >
          <Plus className="h-4 w-4" aria-hidden /> Add another item
        </button>
      </div>

      {/* Timeline */}
      <div className="space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-semibold">Your fact timeline</h2>
            <div className="flex gap-3 text-xs font-medium">
              <button onClick={copy} disabled={!timelineText} className="inline-flex items-center gap-1 text-brand-700 hover:underline disabled:opacity-40 dark:text-brand-400">
                <Copy className="h-3.5 w-3.5" aria-hidden /> {copied ? "Copied" : "Copy"}
              </button>
              <button onClick={downloadIndex} disabled={!timelineText} className="inline-flex items-center gap-1 text-brand-700 hover:underline disabled:opacity-40 dark:text-brand-400">
                <Download className="h-3.5 w-3.5" aria-hidden /> Index
              </button>
            </div>
          </div>
          {timelineText ? (
            <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">{timelineText}</pre>
          ) : (
            <p className="text-sm text-slate-400">Add an item on the left to build your timeline.</p>
          )}
        </div>

        <button
          onClick={useInLetter}
          disabled={!timelineText}
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
        >
          Turn this into a demand letter
          <ArrowRight className="h-4 w-4" aria-hidden />
        </button>
        <p className="text-center text-xs text-slate-400">
          Free to organize. The AI-written, verified letter is the paid step.
        </p>
      </div>
    </div>
  );
}
