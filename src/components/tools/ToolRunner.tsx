"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { US_STATES, type ToolUi } from "@/lib/tools/types";
import { ShieldCheck } from "lucide-react";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { StateUplNotice } from "@/components/legal/StateUplNotice";
import { PerRunConsent } from "@/components/legal/PerRunConsent";
import { AttorneyReviewUpsell } from "@/components/legal/AttorneyReviewUpsell";
import { CitationReport, type CitationReportMeta } from "@/components/legal/CitationReport";
import { PacketButton } from "@/components/legal/PacketButton";
import { CertifiedMailPanel } from "@/components/legal/CertifiedMailPanel";
import { DeadlineTimeline } from "@/components/legal/DeadlineTimeline";
import { SignatureBlock, type Signature } from "@/components/legal/SignatureBlock";
import { SITE } from "@/lib/site";

type Phase = "form" | "preview" | "result";
type Notice = { kind: string; msg: string; href?: string; cta?: string } | null;
type CitationMeta = CitationReportMeta | null;

export function ToolRunner({ ui }: { ui: ToolUi }) {
  const [input, setInput] = useState<Record<string, string>>({});
  const [phase, setPhase] = useState<Phase>("form");
  const [preview, setPreview] = useState("");
  const [result, setResult] = useState("");
  const [citations, setCitations] = useState<CitationMeta>(null);
  const [vaultPath, setVaultPath] = useState<string | null>(null);
  const [signature, setSignature] = useState<Signature | null>(null);
  const [consent, setConsent] = useState(false);
  const [useOpus, setUseOpus] = useState(false);
  const [lang, setLang] = useState<"en" | "es">("en");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [copied, setCopied] = useState(false);

  // One-time prefill handoff from another tool (e.g. the Evidence Organizer → this letter).
  useEffect(() => {
    try {
      const raw = localStorage.getItem(`ade_prefill_${ui.slug}`);
      if (raw) {
        const obj = JSON.parse(raw) as Record<string, string>;
        setInput((p) => ({ ...p, ...obj }));
        localStorage.removeItem(`ade_prefill_${ui.slug}`);
      }
    } catch {
      /* ignore */
    }
  }, [ui.slug]);

  const set = (k: string, v: string) => setInput((p) => ({ ...p, [k]: v }));
  const missing = ui.fields
    .filter((f) => f.required && !(input[f.name] ?? "").trim())
    .map((f) => f.label);

  async function runPreview() {
    setNotice(null);
    if (missing.length) {
      setNotice({ kind: "missing", msg: `Please fill in: ${missing.join(", ")}.` });
      return;
    }
    setLoading(true);
    try {
      const r = await fetch(`/api/preview/${ui.slug}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input }),
      });
      const d = await r.json();
      setPreview(d.preview ?? "");
      setPhase("preview");
    } catch {
      setNotice({ kind: "error", msg: "Could not build the preview. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  async function runFull() {
    setNotice(null);
    if (!consent) {
      setNotice({ kind: "error", msg: "Please acknowledge the notice below to continue." });
      return;
    }
    setLoading(true);
    try {
      const r = await fetch(`/api/ai/${ui.slug}`, {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input, consent, tier: useOpus ? "premium" : undefined, language: lang }),
      });
      if (r.status === 401) {
        setNotice({ kind: "login", msg: "Create a free account or sign in to generate the full version.", href: "/signup", cta: "Create free account" });
        return;
      }
      if (r.status === 402) {
        const d = await r.json().catch(() => ({}));
        setNotice({ kind: "upsell", msg: "You're out of tokens. Choose a plan to generate the full version.", href: d.upsellUrl ?? "/pricing", cta: "See plans" });
        return;
      }
      if (r.status === 503) {
        setNotice({ kind: "unavailable", msg: "AI generation is being switched on. Your free preview above is ready to use now." });
        return;
      }
      if (!r.ok) {
        setNotice({ kind: "error", msg: "Generation failed. Please try again." });
        return;
      }
      const d = await r.json();
      setResult(d.text ?? "");
      setCitations(d.citationMeta ?? null);
      setVaultPath(d.vaultPath ?? null);
      setSignature(null);
      setPhase("result");
    } catch {
      setNotice({ kind: "error", msg: "Generation failed. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      /* ignore */
    }
  };

  const inputCls =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-800";

  return (
    {/* data-ios-keep: the user's generated letter / analysis contains dispute dollar amounts
        ("$500 deposit", etc.) — the iOS free-companion price scrubber must NOT hide those. The
        out-of-tokens upsell inside still hides on iOS via its own data-hide-in-app class. */}
    <div data-ios-keep className="grid gap-8 lg:grid-cols-2">
      {/* ── Form ── */}
      <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
        <h2 className="text-lg font-semibold">Your details</h2>
        <div className="mt-4 space-y-4">
          {ui.fields.map((f) => (
            <div key={f.name}>
              <label className="mb-1 block text-sm font-medium">
                {f.label}
                {f.required && <span className="text-brand-600"> *</span>}
              </label>
              {f.type === "textarea" ? (
                <textarea
                  rows={5}
                  className={inputCls}
                  placeholder={f.placeholder}
                  value={input[f.name] ?? ""}
                  onChange={(e) => set(f.name, e.target.value)}
                />
              ) : f.type === "select" || f.type === "state" ? (
                <select
                  className={inputCls}
                  value={input[f.name] ?? ""}
                  onChange={(e) => set(f.name, e.target.value)}
                >
                  <option value="">Select…</option>
                  {(f.type === "state" ? US_STATES : f.options ?? []).map((o) => (
                    <option key={o} value={o}>
                      {o}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  inputMode={f.type === "money" ? "decimal" : undefined}
                  className={inputCls}
                  placeholder={f.type === "money" ? "$0" : f.placeholder}
                  value={input[f.name] ?? ""}
                  onChange={(e) => set(f.name, e.target.value)}
                />
              )}
              {f.help && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
            </div>
          ))}
        </div>
        <button
          onClick={runPreview}
          disabled={loading}
          className="mt-6 w-full rounded-lg bg-slate-900 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60 dark:bg-white dark:text-slate-900"
        >
          {loading && phase === "form" ? "Building preview…" : "Preview free"}
        </button>
        {notice?.kind === "missing" && (
          <p className="mt-3 text-sm text-amber-600">{notice.msg}</p>
        )}
      </div>

      {/* ── Output ── */}
      <div className="space-y-4">
        {phase === "form" && (
          <div className="flex h-full min-h-[200px] items-center justify-center rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500 dark:border-slate-700">
            Fill in your details and hit <strong className="mx-1">Preview free</strong> to see your {ui.outputKind}.
          </div>
        )}

        {(phase === "preview" || phase === "result") && (
          <>
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold">
                  {phase === "result" ? "Your full version" : "Free preview"}
                </h2>
                <button
                  onClick={() => copy(phase === "result" ? result : preview)}
                  className="text-xs font-medium text-brand-700 hover:underline dark:text-brand-400"
                >
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">
                {phase === "result" ? result : preview}
              </pre>

              {phase === "result" && citations && <CitationReport meta={citations} />}

              {/* UPL notice on EVERY output (owner's SET 3). */}
              <UplDisclaimer className="mt-5" />
              {(input.state ?? "").trim() && (
                <StateUplNotice state={input.state} className="mt-3" />
              )}
            </div>

            {phase === "result" && <SignatureBlock onSign={setSignature} />}

            {phase === "result" && (
              <PacketButton
                className="flex w-full items-center justify-center gap-2 rounded-lg border border-brand-300 bg-white px-4 py-2.5 text-sm font-semibold text-brand-700 transition hover:border-brand-400 hover:bg-brand-50 dark:border-brand-700 dark:bg-slate-900 dark:text-brand-300"
                data={{
                  appName: SITE.appName,
                  siteUrl: SITE.url,
                  title: ui.title,
                  letter: result,
                  state: (input.state ?? "").trim() || undefined,
                  checkedAt: citations?.checkedAt,
                  sources: citations?.sources ?? [],
                  removedCount: citations?.removed.length ?? 0,
                  signature: signature ?? undefined,
                }}
              />
            )}

            {phase === "result" && (
              <DeadlineTimeline state={input.state} category={input.category} title={ui.title} />
            )}

            {phase === "result" && <CertifiedMailPanel letter={result} title={ui.title} />}

            {phase === "result" && <AttorneyReviewUpsell matter={ui.title.toLowerCase()} />}

            {phase === "result" && (
              <p className="text-sm text-slate-500">
                Saved to your{" "}
                <Link href="/vault" className="text-brand-700 underline dark:text-brand-400">
                  document vault
                </Link>
                .
                {vaultPath && (
                  <>
                    {" · "}
                    <a href={vaultPath} className="text-brand-700 underline dark:text-brand-400">
                      Download
                    </a>
                  </>
                )}
              </p>
            )}

            {phase === "preview" && (
              <div className="rounded-2xl border border-brand-200 bg-brand-50 p-6 dark:border-brand-800 dark:bg-brand-950/40">
                <h3 className="font-semibold text-slate-900 dark:text-white">
                  Unlock the full version — {ui.priceUsd}
                </h3>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  The full version is written by AI for your exact situation, with the right
                  language and citations, ready to use.
                </p>
                {ui.verifiesCitations && (
                  <p className="mt-2 flex items-center gap-1.5 text-sm font-medium text-green-700 dark:text-green-400">
                    <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden />
                    Every statute cited is checked against a real source — never invented.
                  </p>
                )}
                <div className="mt-4 space-y-3">
                  <div className="flex items-center gap-2 text-sm">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Language:</span>
                    <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600">
                      {([["en", "English"], ["es", "Español"]] as const).map(([v, label]) => (
                        <button
                          key={v}
                          type="button"
                          onClick={() => setLang(v)}
                          className={`px-3 py-1.5 text-xs font-semibold transition ${
                            lang === v
                              ? "bg-brand-600 text-white"
                              : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  <PerRunConsent onChange={setConsent} />
                  {ui.opusUpgrade && (
                    <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                      <input
                        type="checkbox"
                        checked={useOpus}
                        onChange={(e) => setUseOpus(e.target.checked)}
                        className="h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
                      />
                      Use the deeper Opus analysis (uses more tokens)
                    </label>
                  )}
                  <button
                    onClick={runFull}
                    disabled={loading || !consent}
                    className="w-full rounded-lg bg-brand-600 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-60"
                  >
                    {loading ? "Generating…" : ui.submitLabel}
                  </button>
                </div>
                {notice && notice.kind !== "missing" && (
                  <div className="mt-3 text-sm" data-hide-in-app={notice.kind === "upsell" ? "" : undefined}>
                    <span className="text-slate-700 dark:text-slate-300">{notice.msg}</span>
                    {notice.href && (
                      <Link href={notice.href} className="ml-2 font-semibold text-brand-700 underline dark:text-brand-400">
                        {notice.cta ?? "Continue"}
                      </Link>
                    )}
                  </div>
                )}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
