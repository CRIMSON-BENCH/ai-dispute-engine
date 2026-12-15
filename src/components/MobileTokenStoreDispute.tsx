"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/nextjs";
import { MobileTokenStore } from "@crimson-bench/core/mobile-iap";

/**
 * The iOS free-companion fallback: globals.css shows it ONLY under the iOS shell
 * (`.only-in-app`), so on web + Android it's CSS-hidden and nothing extra appears. Rendered
 * during SSR + the first client paint so `/pricing` stays statically generated for SEO.
 */
function CompanionNotice() {
  return (
    <div className="only-in-app mx-auto mt-10 max-w-xl rounded-2xl border border-brand-200 bg-brand-50 p-6 text-center dark:border-brand-800 dark:bg-brand-950/40">
      <h2 className="text-lg font-semibold">Plans are managed on the web</h2>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        This app is a free companion. Choose or change a plan at aidisputeengine.com —
        your plan and tokens work here automatically.
      </p>
    </div>
  );
}

/**
 * Calls useAuth — rendered CLIENT-ONLY (after mount), never during prerender, so Clerk's
 * request context is guaranteed present. Under the iOS shell MobileTokenStore renders real
 * StoreKit 2 buy buttons that credit the shared wallet (same ledger as Stripe) via
 * `@crimson-bench/core/mobile-iap` → POST /api/iap/apple/credit; off iOS it renders the fallback.
 */
function MobileTokenStoreInner({ className }: { className?: string }) {
  const { getToken } = useAuth();
  // data-ios-keep: the in-app StoreKit store shows Apple IAP prices (compliant with Guideline
  // 3.1.1), so the iOS free-companion price scrubber must not hide them.
  return (
    <div data-ios-keep>
      <MobileTokenStore
        appId="dis"
        getToken={getToken}
        fallback={<CompanionNotice />}
        onCredited={() => location.reload()}
        className={className}
      />
    </div>
  );
}

/**
 * AI Dispute Engine's in-app (Capacitor iOS) token & subscription store.
 *
 * `/pricing` is statically generated (SEO — part of the 30k-page catalog), so this widget must
 * NOT call `useAuth` during prerender: there is no Clerk request context at static-generation
 * time, which throws "useAuth can only be used within <ClerkProvider>" and fails the build.
 * So we render the companion notice during SSR + first client paint, then mount the real
 * (useAuth) widget only after hydration — the page stays static and auth stays client-side.
 *
 * Needs the native `CbStoreKit` plugin in the iOS project (see mobile/ios/) + the ASC products:
 *   com.aidisputeengine.app.tokens.{small,medium,large}
 *   com.aidisputeengine.app.sub.{basic,pro,family,firm}
 * See side-session-notes iap-mobile-client-handover.md for the full contract.
 */
export function MobileTokenStoreDispute({ className }: { className?: string }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  // SSR + first client render (pre-hydration): the fallback only — no useAuth at prerender.
  if (!mounted) return <CompanionNotice />;
  return <MobileTokenStoreInner className={className} />;
}
