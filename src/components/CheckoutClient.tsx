"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { track } from "@vercel/analytics";
import Link from "next/link";

type State = "loading" | "login" | "unavailable" | "error";

export function CheckoutClient() {
  const sp = useSearchParams();
  const plan = sp.get("plan") ?? "";
  const cadence = sp.get("cadence") === "yearly" ? "yearly" : "monthly";
  const [state, setState] = useState<State>("loading");

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        // Conversion funnel: checkout started (subscription).
        track("checkout_started", { kind: "subscription", plan, cadence });
        const r = await fetch("/api/checkout", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ plan, cadence }),
        });
        if (cancelled) return;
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
        if (!cancelled) setState("error");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [plan, cadence]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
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
  );
}
