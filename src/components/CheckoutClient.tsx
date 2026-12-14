"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import { track } from "@vercel/analytics";
import Link from "next/link";
import { acknowledgementText } from "@crimson-bench/core/legal";
import { SITE } from "@/lib/site";

type State = "consent" | "loading" | "login" | "unavailable" | "error";

export function CheckoutClient() {
  const sp = useSearchParams();
  const plan = sp.get("plan") ?? "";
  const cadence = sp.get("cadence") === "yearly" ? "yearly" : "monthly";
  const [state, setState] = useState<State>("consent");
  const [acked, setAcked] = useState(false);

  async function start() {
    if (!acked) return;
    setState("loading");
    try {
      // Conversion funnel: checkout started (subscription).
      track("checkout_started", { kind: "subscription", plan, cadence });
      const r = await fetch("/api/checkout", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ plan, cadence, ack: true }),
      });
      if (r.status === 401) return setState("login");
      if (r.status === 503) return setState("unavailable");
      if (!r.ok) return setState("error");
      const d = await r.json();
      if (d.url) {
        window.location.href = d.url as string;
        return;
      }
      setState("error");
    } catch {
      setState("error");
    }
  }

  return (
    <>
    <div data-hide-in-app className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      {state === "consent" && (
        <div className="w-full text-left">
          <h1 className="text-xl font-semibold">Before you continue</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            {SITE.appName} is self-help software. Please confirm you understand how it works, then
            continue to secure checkout.
          </p>
          <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 dark:border-slate-700">
            <input
              type="checkbox"
              checked={acked}
              onChange={(e) => setAcked(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-600 focus:ring-brand-600"
            />
            <span className="text-sm text-slate-700 dark:text-slate-300">
              {acknowledgementText({ appName: SITE.appName, context: "purchase" })}
            </span>
          </label>
          <button
            onClick={start}
            disabled={!acked}
            className="mt-5 w-full rounded-lg bg-brand-600 py-3 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
          >
            Continue to secure checkout
          </button>
          <p className="mt-3 text-center text-xs text-slate-500">
            By continuing you agree to our{" "}
            <Link href="/terms" className="underline">
              Terms
            </Link>{" "}
            and{" "}
            <Link href="/privacy" className="underline">
              Privacy Policy
            </Link>
            .
          </p>
        </div>
      )}
      {state === "loading" && (
        <>
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brand-600 border-t-transparent" />
          <p className="mt-4 text-sm text-slate-600 dark:text-slate-400">
            Taking you to secure checkout…
          </p>
        </>
      )}
      {state === "login" && (
        <>
          <h1 className="text-xl font-semibold">Sign in to continue</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Create a free account or sign in, then come back to checkout.
          </p>
          <Link
            href={`/signup?plan=${plan}`}
            className="mt-4 rounded-lg bg-brand-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-brand-700"
          >
            Create free account
          </Link>
        </>
      )}
      {state === "unavailable" && (
        <>
          <h1 className="text-xl font-semibold">Checkout is coming online</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Payments are being switched on. In the meantime, every tool has a free preview.
          </p>
          <Link href="/tools" className="mt-4 text-sm font-semibold text-brand-700 underline dark:text-brand-400">
            Explore the tools
          </Link>
        </>
      )}
      {state === "error" && (
        <>
          <h1 className="text-xl font-semibold">Something went wrong</h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            We couldn&apos;t start checkout. Please try again from the{" "}
            <Link href="/pricing" className="text-brand-700 underline dark:text-brand-400">
              pricing page
            </Link>
            .
          </p>
        </>
      )}
    </div>
    {/* iOS free-companion fallback: purchases live on the web (Guideline 3.1.1). */}
    <div className="only-in-app mx-auto max-w-md px-4 py-16 text-center">
      <h1 className="text-xl font-semibold">Manage your plan on the web</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        Purchases aren&apos;t available in the app. Visit{" "}
        <span className="font-medium">aidisputeengine.com</span> to choose a plan — your
        existing plan and tokens work here automatically.
      </p>
    </div>
    </>
  );
}
