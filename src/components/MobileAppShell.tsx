"use client";

import { useEffect } from "react";
import {
  MobileErrorBoundary,
  OfflineGuard,
  MobileSplashGate,
  setupMobileChrome,
} from "@crimson-bench/core/mobile-ui";

/**
 * Branded splash shown over first paint inside the native shell — matches www/index.html
 * and the native Capacitor splash (teal #0d9488 + wordmark) so there's no white flash.
 */
function BrandSplash() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#0d9488] px-6 text-center text-white">
      <div className="text-2xl font-bold tracking-tight">AI Dispute Engine</div>
      <p className="mt-2 text-sm text-white/80">Self-help software · not a law firm</p>
    </div>
  );
}

/**
 * Native-polish wrapper for the Capacitor shell (Column 2). Inert on web: off a native
 * Capacitor shell every hook reports unsupported and no-ops, so the web build is unchanged.
 *
 * - MobileErrorBoundary — catches render errors with a native error screen (+ error haptic).
 * - OfflineGuard — shows an offline screen when the device drops offline; auto-recovers.
 * - MobileSplashGate — holds the branded splash until first paint (no white flash). Pairs
 *   with capacitor.config → plugins.SplashScreen.launchAutoHide=false.
 * - setupMobileChrome — status-bar style matched to the current theme (light header → dark
 *   icons; dark header → light icons), re-applied on theme toggle, plus the shared
 *   --sat/--sab/--sal/--sar safe-area vars. We deliberately DON'T pass `overlay`, so the
 *   shell's existing StatusBar overlay config (capacitor.config.ts) is left as-is.
 *
 * Push + deep links live in <PushBootstrap/> (rendered by the layout only when Clerk is
 * configured, since it needs useAuth()).
 */
export function MobileAppShell({ children }: { children: React.ReactNode }) {
  useEffect(() => {
    const apply = () => {
      const dark = document.documentElement.classList.contains("dark");
      // "dark" = light icons (dark header); "light" = dark icons (light header).
      void setupMobileChrome({ style: dark ? "dark" : "light" });
    };
    apply();
    // Re-style the status bar when the theme toggles (ThemeToggle flips the `dark` class).
    const obs = new MutationObserver(apply);
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => obs.disconnect();
  }, []);

  return (
    <MobileErrorBoundary>
      <OfflineGuard>
        <MobileSplashGate splash={<BrandSplash />}>{children}</MobileSplashGate>
      </OfflineGuard>
    </MobileErrorBoundary>
  );
}
