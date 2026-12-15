"use client";

import { useAuth } from "@clerk/nextjs";
import { useRouter } from "next/navigation";
import { PushRegistrar } from "@crimson-bench/core/mobile-push";

/**
 * Route a notification tap (or a Universal Link) to the right AI Dispute Engine page.
 * The shared default sends purchase/receipt → /wallet, but this app has no /wallet route —
 * its token store + live balance live on /pricing (<MobileTokenStoreDispute/>), and the
 * account/vault on /account — so we remap here.
 */
function resolveRoute(data: Record<string, unknown> | undefined): string | null {
  const explicit = (data?.route ?? data?.path ?? data?.deeplink ?? data?.link ?? data?.url) as
    | string
    | undefined;
  if (explicit) {
    const s = String(explicit);
    try {
      if (/^https?:\/\//i.test(s)) {
        const u = new URL(s);
        return u.pathname + u.search + u.hash;
      }
    } catch {
      /* fall through to raw string */
    }
    return s.startsWith("/") ? s : `/${s}`;
  }
  const type = String(data?.type ?? "").toLowerCase();
  if (["receipt", "purchase", "credit", "topup", "tokens", "wallet"].includes(type)) return "/pricing";
  if (["account", "entitlement", "subscription"].includes(type)) return "/account";
  if (["reengagement", "home"].includes(type)) return "/";
  return null;
}

/**
 * Headless push + deep-link registrar (Column 3). Registers for push on mount, POSTs the
 * device token to the shared wallet, routes notification taps, and routes Universal Links
 * (applinks:aidisputeengine.com / www) into the Next.js router. Inert on web + on Android
 * without the plugin. Rendered by the layout only when Clerk is configured (needs useAuth()).
 */
export function PushBootstrap() {
  const { getToken } = useAuth();
  const router = useRouter();
  return (
    <PushRegistrar
      appId="dis"
      getToken={getToken}
      router={router}
      deepLinks
      resolveRoute={resolveRoute}
    />
  );
}
