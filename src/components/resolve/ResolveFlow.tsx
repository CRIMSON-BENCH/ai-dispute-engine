"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Check,
  FileText,
  Send,
  CalendarClock,
  ArrowRight,
  Scale,
  Gavel,
  MessageSquareReply,
  Loader2,
} from "lucide-react";
import { cbHaptic } from "@crimson-bench/core/mobile-ui";
import { US_STATES } from "@/lib/tools/types";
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

// ── Intake: field names match the evidence-to-demand spec so the shared intake flows straight
//    into the proven, metered, citation-verified /api/ai route with no mapping. ──
type Field = {
  name: string;
  label: string;
  type: "text" | "textarea" | "select" | "state" | "money";
  required?: boolean;
  placeholder?: string;
  help?: string;
  options?: string[];
};

const CATEGORY_OPTIONS = [
  "Security deposit",
  "Unpaid invoice",
  "Contractor / home repair",
  "Insurance claim",
  "Consumer / refund",
  "Property damage",
  "Other",
];

const CORE_FIELDS: Field[] = [
  { name: "senderName", label: "Your name", type: "text", required: true },
  { name: "recipientName", label: "Who is the dispute with?", type: "text", required: true, placeholder: "Person or company" },
  { name: "state", label: "Your state", type: "state", required: true },
  { name: "category", label: "Type of dispute", type: "select", required: true, options: CATEGORY_OPTIONS },
  { name: "amount", label: "Amount you're owed", type: "money", required: true, placeholder: "$0" },
];

const STORY_FIELDS: Field[] = [
  { name: "summary", label: "What happened?", type: "textarea", required: true, placeholder: "Dates, what was promised, what went wrong." },
  {
    name: "evidence",
    label: "Your evidence (one item per line)",
    type: "textarea",
    required: true,
    placeholder: "2024-03-01 — Signed lease, $1,200 deposit\n2024-06-30 — Moved out, left clean\n2024-07-20 — No deposit returned, no itemized list",
    help: "Dates, amounts, and references make the letter stronger. The AI uses only what you list — it never invents evidence.",
  },
  { name: "deadline", label: "Days to respond", type: "text", placeholder: "14", help: "Used for your reminder and escalation timing." },
];

const ALL_FIELDS = [...CORE_FIELDS, ...STORY_FIELDS];
const STORAGE_KEY = "ade_resolve_intake";

type Snapshot = {
  preview: string;
  sourceCount: number;
  sources: { label: string; citation: string; url: string | null; scope: string }[];
  timeline: {
    stateName: string;
    recognized: boolean;
    responseByISO: string;
    responseDays: number;
    statuteOfLimitations: string | null;
    smallClaims: { limit: number; court: string; filingFee: string; onlineFiling: boolean; lawyersAllowed: boolean } | null;
  };
};

type Notice = { kind: string; msg: string; href?: string; cta?: string; hideInApp?: boolean } | null;

const STEPS = [
  { n: 1, label: "Describe" },
  { n: 2, label: "Snapshot" },
  { n: 3, label: "Draft" },
  { n: 4, label: "Send & escalate" },
];

function money(n: number) {
  return n.toLocaleString("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
}
function fmtDate(iso: string) {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ""
    : d.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
}

export function ResolveFlow() {
  const router = useRouter();
  const [intake, setIntake] = useState<Record<string, string>>({});
  const [step, setStep] = useState(1);
  const [entered, setEntered] = useState(false);

  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [result, setResult] = useState("");
  const [citations, setCitations] = useState<CitationReportMeta | null>(null);
  const [vaultPath, setVaultPath] = useState<string | null>(null);
  const [signature, setSignature] = useState<Signature | null>(null);

  const [consent, setConsent] = useState(false);
  const [useOpus, setUseOpus] = useState(false);
  const [lang, setLang] = useState<"en" | "es">("en");
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState<Notice>(null);
  const [copied, setCopied] = useState(false);

  // Resume: hydrate the intake from a prior visit so a half-finished dispute isn't lost.
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setIntake(JSON.parse(raw) as Record<string, string>);
    } catch {
      /* ignore */
    }
  }, []);

  // Persist the intake (debounce-free; it's tiny) so reload/return keeps the user's place.
  useEffect(() => {
    try {
      if (Object.keys(intake).length) localStorage.setItem(STORAGE_KEY, JSON.stringify(intake));
    } catch {
      /* ignore */
    }
  }, [intake]);

  // Subtle per-step entrance (no custom keyframes needed; inert where motion is reduced).
  useEffect(() => {
    setEntered(false);
    const id = requestAnimationFrame(() => setEntered(true));
    if (typeof window !== "undefined") window.scrollTo({ top: 0, behavior: "smooth" });
    return () => cancelAnimationFrame(id);
  }, [step]);

  const set = (k: string, v: string) => setIntake((p) => ({ ...p, [k]: v }));
  const missing = useMemo(
    () => ALL_FIELDS.filter((f) => f.required && !(intake[f.name] ?? "").trim()).map((f) => f.label),
    [intake],
  );

  const amountNum = Number((intake.amount ?? "").replace(/[^0-9.]/g, "")) || 0;
  const cap = snapshot?.timeline.smallClaims?.limit ?? null;
  const fitsSmallClaims = cap != null ? amountNum > 0 && amountNum <= cap : null;

  function goStep(n: number) {
    cbHaptic("selection");
    setNotice(null);
    setStep(n);
  }

  async function runSnapshot() {
    setNotice(null);
    if (missing.length) {
      setNotice({ kind: "missing", msg: `Please fill in: ${missing.join(", ")}.` });
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/resolve/snapshot", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input: intake }),
      });
      const d = (await r.json()) as Snapshot;
      setSnapshot(d);
      goStep(2);
    } catch {
      setNotice({ kind: "error", msg: "Could not build your snapshot. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  async function runDraft() {
    setNotice(null);
    if (!consent) {
      setNotice({ kind: "error", msg: "Please acknowledge the notice below to continue." });
      return;
    }
    setLoading(true);
    try {
      const r = await fetch("/api/ai/evidence-to-demand", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ input: intake, consent, tier: useOpus ? "premium" : undefined, language: lang }),
      });
      if (r.status === 401) {
        setNotice({ kind: "login", msg: "Create a free account or sign in to generate the full version.", href: "/signup", cta: "Create free account" });
        return;
      }
      if (r.status === 402) {
        const d = await r.json().catch(() => ({}));
        setNotice({ kind: "upsell", msg: "You're out of tokens. Choose a plan to generate the full version.", href: d.upsellUrl ?? "/pricing", cta: "See plans", hideInApp: true });
        return;
      }
      if (r.status === 503) {
        setNotice({ kind: "unavailable", msg: "AI generation is being switched on. Your free snapshot and template above are ready to use now." });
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
      cbHaptic("light");
      goStep(4);
    } catch {
      setNotice({ kind: "error", msg: "Generation failed. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  function escalateTo(slug: string, fields: Record<string, string>) {
    cbHaptic("light");
    try {
      localStorage.setItem(`ade_prefill_${slug}`, JSON.stringify(fields));
    } catch {
      /* ignore — the target tool still works, just without prefill */
    }
    router.push(`/tools/${slug}`);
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
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500 dark:border-slate-600 dark:bg-slate-800";

  const field = (f: Field) => (
    <div key={f.name}>
      <label className="mb-1 block text-sm font-medium">
        {f.label}
        {f.required && <span className="text-teal-600"> *</span>}
      </label>
      {f.type === "textarea" ? (
        <textarea rows={f.name === "evidence" ? 4 : 4} className={inputCls} placeholder={f.placeholder} value={intake[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)} />
      ) : f.type === "select" || f.type === "state" ? (
        <select className={inputCls} value={intake[f.name] ?? ""} onChange={(e) => set(f.name, e.target.value)}>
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
          placeholder={f.placeholder}
          value={intake[f.name] ?? ""}
          onChange={(e) => set(f.name, e.target.value)}
        />
      )}
      {f.help && <p className="mt-1 text-xs text-slate-500">{f.help}</p>}
    </div>
  );

  const stateChosen = (intake.state ?? "").trim();

  // data-ios-keep: this flow shows the user's own dispute dollar amounts (e.g. "$1,200 deposit")
  // and their generated letter — the iOS App Store free-companion price scrubber must NOT hide
  // those. Paid-plan upsell notices inside carry their own data-hide-in-app.
  return (
    <div data-ios-keep className="mx-auto max-w-4xl">
      {/* Progress rail */}
      <ol className="mb-8 flex items-center gap-2 text-xs font-medium sm:gap-3 sm:text-sm">
        {STEPS.map((s, i) => {
          const done = step > s.n;
          const active = step === s.n;
          return (
            <li key={s.n} className="flex flex-1 items-center gap-2">
              <button
                type="button"
                onClick={() => (s.n < step ? goStep(s.n) : undefined)}
                disabled={s.n > step}
                className={`flex items-center gap-2 rounded-full px-1 ${s.n < step ? "cursor-pointer" : "cursor-default"}`}
                aria-current={active ? "step" : undefined}
              >
                <span
                  className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-xs font-bold transition ${
                    done
                      ? "border-teal-600 bg-teal-600 text-white"
                      : active
                        ? "border-teal-600 text-teal-700 dark:text-teal-400"
                        : "border-slate-300 text-slate-400 dark:border-slate-600"
                  }`}
                >
                  {done ? <Check className="h-4 w-4" /> : s.n}
                </span>
                <span className={`hidden sm:inline ${active ? "text-slate-900 dark:text-white" : "text-slate-500"}`}>{s.label}</span>
              </button>
              {i < STEPS.length - 1 && <span className={`h-px flex-1 ${done ? "bg-teal-600" : "bg-slate-200 dark:bg-slate-700"}`} />}
            </li>
          );
        })}
      </ol>

      <div className={`transition-all duration-300 ease-out ${entered ? "translate-y-0 opacity-100" : "translate-y-2 opacity-0"}`}>
        {/* ── STEP 1 — Describe ── */}
        {step === 1 && (
          <section>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Resolve your dispute — start to finish</h1>
            <p className="mt-2 max-w-2xl text-slate-600 dark:text-slate-400">
              Tell us what happened once. You&apos;ll get a free snapshot of your position, then a verified-citation
              demand letter, delivery, deadline tracking, and your next moves — all in one place.
            </p>
            <UplDisclaimer variant="banner" className="mt-5" />

            <div className="mt-6 grid gap-6 lg:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">The dispute</h2>
                <div className="mt-4 space-y-4">{CORE_FIELDS.map(field)}</div>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Your story &amp; evidence</h2>
                <div className="mt-4 space-y-4">{STORY_FIELDS.map(field)}</div>
              </div>
            </div>

            {notice?.kind === "missing" && <p className="mt-4 text-sm text-amber-600">{notice.msg}</p>}
            {notice?.kind === "error" && <p className="mt-4 text-sm text-red-600">{notice.msg}</p>}

            <div className="mt-6 flex flex-col items-start gap-2">
              <button
                onClick={runSnapshot}
                disabled={loading}
                className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 px-6 py-3 text-base font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60 sm:w-auto"
              >
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                See my free snapshot
                <ArrowRight className="h-4 w-4" />
              </button>
              <p className="text-xs text-slate-500">Free &mdash; no account needed. The snapshot never uses paid AI.</p>
            </div>
          </section>
        )}

        {/* ── STEP 2 — Snapshot (free, deterministic) ── */}
        {step === 2 && snapshot && (
          <section>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Your free dispute snapshot</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Built from verified {snapshot.timeline.recognized ? snapshot.timeline.stateName : "state"} data — information, not legal advice.
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-green-200 bg-green-50 p-5 dark:border-green-900 dark:bg-green-950/30">
                <div className="flex items-center gap-2 text-green-800 dark:text-green-300">
                  <ShieldCheck className="h-5 w-5" />
                  <span className="text-sm font-semibold">Verified sources</span>
                </div>
                <p className="mt-2 text-3xl font-bold text-slate-900 dark:text-white">{snapshot.sourceCount}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  real statutes available to cite for this dispute — we never invent law.
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <CalendarClock className="h-5 w-5 text-teal-600" />
                  <span className="text-sm font-semibold">Respond by</span>
                </div>
                <p className="mt-2 text-lg font-bold text-slate-900 dark:text-white">{fmtDate(snapshot.timeline.responseByISO)}</p>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">a {snapshot.timeline.responseDays}-day window before you escalate.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
                  <Gavel className="h-5 w-5 text-teal-600" />
                  <span className="text-sm font-semibold">Venue check</span>
                </div>
                {snapshot.timeline.smallClaims ? (
                  <>
                    <p className="mt-2 text-sm font-semibold text-slate-900 dark:text-white">
                      {fitsSmallClaims === true
                        ? `Fits small claims (${money(snapshot.timeline.smallClaims.limit)} cap)`
                        : fitsSmallClaims === false
                          ? `Above the ${money(snapshot.timeline.smallClaims.limit)} small-claims cap`
                          : `Small-claims cap ${money(snapshot.timeline.smallClaims.limit)}`}
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{snapshot.timeline.smallClaims.court}</p>
                  </>
                ) : (
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">Confirm your state&apos;s small-claims limit.</p>
                )}
              </div>
            </div>

            {snapshot.sources.length > 0 && (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
                <p className="text-sm font-semibold text-slate-900 dark:text-white">Statutes available for your letter</p>
                <ul className="mt-3 space-y-2">
                  {snapshot.sources.map((s) => (
                    <li key={s.citation} className="flex items-start gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-green-600" />
                      <span>
                        <span className="font-medium">{s.label}</span> —{" "}
                        {s.url ? (
                          <a href={s.url} target="_blank" rel="noopener noreferrer" className="text-teal-700 underline dark:text-teal-400">
                            {s.citation}
                          </a>
                        ) : (
                          <span>{s.citation}</span>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                <p className="mt-3 text-xs text-slate-500">Only verified sources are cited; anything we can&apos;t verify is removed from your letter.</p>
              </div>
            )}

            <div className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">Free template preview</h2>
                <button onClick={() => copy(snapshot.preview)} className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400">
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">{snapshot.preview}</pre>
              <UplDisclaimer className="mt-5" />
              {stateChosen && <StateUplNotice state={stateChosen} className="mt-3" />}
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-center">
              <button
                onClick={() => goStep(3)}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-teal-600 px-6 py-3 text-base font-semibold text-white transition hover:bg-teal-700"
              >
                <FileText className="h-4 w-4" />
                Generate my verified-citation letter
                <ArrowRight className="h-4 w-4" />
              </button>
              <button onClick={() => goStep(1)} className="text-sm font-medium text-slate-500 underline underline-offset-4 hover:text-slate-800 dark:hover:text-slate-200">
                Edit my details
              </button>
            </div>
          </section>
        )}

        {/* ── STEP 3 — Draft (paid, token-gated via the existing /api/ai route) ── */}
        {step === 3 && (
          <section className="mx-auto max-w-2xl">
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Generate your demand letter</h1>
            <p className="mt-2 text-slate-600 dark:text-slate-400">
              Written by AI for your exact situation, grounded in the evidence you listed, with every statute checked
              against a real source before you see it.
            </p>

            <div className="mt-6 rounded-2xl border border-teal-200 bg-teal-50 p-6 dark:border-teal-800 dark:bg-teal-950/40">
              <p className="flex items-center gap-1.5 text-sm font-medium text-green-700 dark:text-green-400">
                <ShieldCheck className="h-4 w-4 shrink-0" aria-hidden />
                Every statute cited is checked against a real source — never invented.
              </p>

              <div className="mt-4 space-y-3">
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">Language:</span>
                  <div className="inline-flex overflow-hidden rounded-lg border border-slate-300 dark:border-slate-600">
                    {(["en", "es"] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => setLang(v)}
                        className={`px-3 py-1.5 text-xs font-semibold transition ${lang === v ? "bg-teal-600 text-white" : "bg-white text-slate-600 hover:bg-slate-50 dark:bg-slate-800 dark:text-slate-300"}`}
                      >
                        {v === "en" ? "English" : "Español"}
                      </button>
                    ))}
                  </div>
                </div>

                <PerRunConsent onChange={setConsent} />

                <label className="flex cursor-pointer items-center gap-2 text-sm text-slate-600 dark:text-slate-400">
                  <input type="checkbox" checked={useOpus} onChange={(e) => setUseOpus(e.target.checked)} className="h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500" />
                  Use the deeper Opus analysis (uses more tokens)
                </label>

                <button
                  onClick={runDraft}
                  disabled={loading || !consent}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-teal-600 py-3 text-sm font-semibold text-white transition hover:bg-teal-700 disabled:opacity-60"
                >
                  {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <FileText className="h-4 w-4" />}
                  {loading ? "Generating…" : "Generate my verified-citation letter"}
                </button>
              </div>

              {notice && notice.kind !== "missing" && (
                <div className="mt-3 text-sm" data-hide-in-app={notice.hideInApp ? "" : undefined}>
                  <span className="text-slate-700 dark:text-slate-300">{notice.msg}</span>
                  {notice.href && (
                    <Link href={notice.href} className="ml-2 font-semibold text-teal-700 underline dark:text-teal-400">
                      {notice.cta ?? "Continue"}
                    </Link>
                  )}
                </div>
              )}
            </div>

            <button onClick={() => goStep(2)} className="mt-4 text-sm font-medium text-slate-500 underline underline-offset-4 hover:text-slate-800 dark:hover:text-slate-200">
              Back to my snapshot
            </button>
          </section>
        )}

        {/* ── STEP 4 — Send & escalate (result) ── */}
        {step === 4 && (
          <section className="space-y-5">
            <div>
              <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Your verified-citation letter is ready</h1>
              <p className="mt-2 text-slate-600 dark:text-slate-400">Send it, track your deadline, and line up your next move — all below.</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="text-lg font-semibold">Your demand letter</h2>
                <button onClick={() => copy(result)} className="text-xs font-medium text-teal-700 hover:underline dark:text-teal-400">
                  {copied ? "Copied!" : "Copy"}
                </button>
              </div>
              <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-slate-800 dark:text-slate-200">{result}</pre>
              {citations && <CitationReport meta={citations} />}
              <UplDisclaimer className="mt-5" />
              {stateChosen && <StateUplNotice state={stateChosen} className="mt-3" />}
            </div>

            {/* Deliver */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Send className="h-5 w-5 text-teal-600" />
                Deliver your letter
              </div>
              <div className="mt-4 space-y-4">
                <SignatureBlock onSign={setSignature} />
                <PacketButton
                  className="flex w-full items-center justify-center gap-2 rounded-lg border border-teal-300 bg-white px-4 py-2.5 text-sm font-semibold text-teal-700 transition hover:border-teal-400 hover:bg-teal-50 dark:border-teal-700 dark:bg-slate-900 dark:text-teal-300"
                  data={{
                    appName: SITE.appName,
                    siteUrl: SITE.url,
                    title: "Demand letter",
                    letter: result,
                    state: stateChosen || undefined,
                    checkedAt: citations?.checkedAt,
                    sources: citations?.sources ?? [],
                    removedCount: citations?.removed.length ?? 0,
                    signature: signature ?? undefined,
                  }}
                />
                <CertifiedMailPanel letter={result} title="Demand letter" />
                <p className="text-sm text-slate-500">
                  Saved to your{" "}
                  <Link href="/vault" className="text-teal-700 underline dark:text-teal-400">
                    document vault
                  </Link>
                  .
                  {vaultPath && (
                    <>
                      {" · "}
                      <a href={vaultPath} className="text-teal-700 underline dark:text-teal-400">
                        Download
                      </a>
                    </>
                  )}
                </p>
              </div>
            </div>

            {/* Track */}
            <DeadlineTimeline state={intake.state} category={intake.category} title="Demand letter" />

            {/* Escalate */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-700 dark:bg-slate-900">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
                <Scale className="h-5 w-5 text-teal-600" />
                Your next move
              </div>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">Carry your details forward — no retyping.</p>
              <div className="mt-4 grid gap-3 sm:grid-cols-3">
                <button
                  onClick={() =>
                    escalateTo("escalation-pack", {
                      senderName: intake.senderName ?? "",
                      recipientName: intake.recipientName ?? "",
                      state: intake.state ?? "",
                      category: intake.category ?? "",
                      amount: intake.amount ?? "",
                      summary: intake.summary ?? "",
                      deadline: intake.deadline ?? "",
                    })
                  }
                  className="group rounded-xl border border-slate-200 p-4 text-left transition hover:border-teal-500 dark:border-slate-700"
                >
                  <Send className="h-5 w-5 text-teal-600" />
                  <p className="mt-2 text-sm font-semibold group-hover:text-teal-700 dark:group-hover:text-teal-400">No reply / they said no</p>
                  <p className="mt-1 text-xs text-slate-500">Escalation pack: follow-up + final notice + small-claims.</p>
                </button>
                <button
                  onClick={() =>
                    escalateTo("response-predictor", {
                      state: intake.state ?? "",
                      summary: intake.summary ?? "",
                    })
                  }
                  className="group rounded-xl border border-slate-200 p-4 text-left transition hover:border-teal-500 dark:border-slate-700"
                >
                  <MessageSquareReply className="h-5 w-5 text-teal-600" />
                  <p className="mt-2 text-sm font-semibold group-hover:text-teal-700 dark:group-hover:text-teal-400">They replied</p>
                  <p className="mt-1 text-xs text-slate-500">Predict their next move and draft your counter.</p>
                </button>
                <button
                  onClick={() =>
                    escalateTo("small-claims-wizard", {
                      state: intake.state ?? "",
                      claimType: mapClaimType(intake.category ?? ""),
                      amount: intake.amount ?? "",
                      defendant: intake.recipientName ?? "",
                      facts: intake.summary ?? "",
                    })
                  }
                  className="group rounded-xl border border-slate-200 p-4 text-left transition hover:border-teal-500 dark:border-slate-700"
                >
                  <Gavel className="h-5 w-5 text-teal-600" />
                  <p className="mt-2 text-sm font-semibold group-hover:text-teal-700 dark:group-hover:text-teal-400">Ready to file</p>
                  <p className="mt-1 text-xs text-slate-500">Small-claims wizard: court, forms, fees, evidence.</p>
                </button>
              </div>
            </div>

            <AttorneyReviewUpsell matter="demand letter" />

            <div className="flex flex-wrap gap-4 pt-2">
              <button onClick={() => goStep(1)} className="text-sm font-medium text-slate-500 underline underline-offset-4 hover:text-slate-800 dark:hover:text-slate-200">
                Start another dispute
              </button>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}

function mapClaimType(category: string): string {
  switch (category) {
    case "Security deposit":
      return "Security deposit";
    case "Property damage":
      return "Property damage";
    case "Contractor / home repair":
      return "Bad work / services";
    case "Unpaid invoice":
      return "Unpaid money";
    case "Consumer / refund":
      return "Consumer refund";
    default:
      return "Other";
  }
}
