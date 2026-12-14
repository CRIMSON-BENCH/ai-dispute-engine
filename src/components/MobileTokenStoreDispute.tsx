"use client";

import { useAuth } from "@clerk/nextjs";
import { MobileTokenStore } from "@crimson-bench/core/mobile-iap";

/**
 * AI Dispute Engine's in-app (Capacitor iOS) token & subscription store.
 *
 * Under the iOS shell this renders real StoreKit 2 buy buttons that credit the shared
 * token wallet (same ledger as Stripe) through `@crimson-bench/core/mobile-iap` →
 * POST /api/iap/apple/credit. Off iOS (web + Android) — and on iOS if the native bridge
 * isn't resolvable — it renders `fallback`: our existing `.only-in-app` companion notice,
 * which globals.css shows ONLY under the iOS shell. So on web + Android the fallback is
 * CSS-hidden and nothing extra appears (those platforms keep the full <PriceCard> Stripe
 * flow below, unchanged); on iOS without the bridge, the "manage on the web" notice shows.
 *
 * Needs the native `CbStoreKit` plugin in the iOS project (see mobile/ios/) and the
 * matching App Store Connect products:
 *   com.aidisputeengine.app.tokens.{small,medium,large}
 *   com.aidisputeengine.app.sub.{basic,pro,family,firm}
 *
 * See side-session-notes iap-mobile-client-handover.md for the full contract.
 */
export function MobileTokenStoreDispute({ className }: { className?: string }) {
  const { getToken } = useAuth();
  return (
    <MobileTokenStore
      appId="dis"
      getToken={getToken}
      fallback={
        <div className="only-in-app mx-auto mt-10 max-w-xl rounded-2xl border border-brand-200 bg-brand-50 p-6 text-center dark:border-brand-800 dark:bg-brand-950/40">
          <h2 className="text-lg font-semibold">Plans are managed on the web</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This app is a free companion. Choose or change a plan at aidisputeengine.com —
            your plan and tokens work here automatically.
          </p>
        </div>
      }
      onCredited={() => location.reload()}
      className={className}
    />
  );
}
