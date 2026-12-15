# AI Dispute Engine iOS in-app purchases — `CbStoreKit` native plugin

The web app is a free companion on iOS today (App Store Guideline 3.1.1). This lane
turns on **real in-app purchases** for the shared token wallet (same ledger as Stripe)
via `@crimson-bench/core/mobile-iap` + a thin StoreKit 2 bridge.

> **Why this lives here and not in `ios/`:** `CbStoreKit` is the one bridge shared by
> all 7 Crimson Bench apps, so its **source is tracked here** and **copied into the
> generated Capacitor app target at archive time**. That keeps the install identical
> across apps and keeps the native IAP-capability change (the In-App Purchase
> entitlement + target membership) out of day-to-day diffs. Whoever archives the iOS
> shell (the mobile-submissions session) runs the install step below.

## Install (in the Capacitor iOS project)

1. Copy both files into the Capacitor app target:
   ```sh
   cp mobile/ios/CbStoreKitPlugin.swift mobile/ios/CbStoreKitPlugin.m ios/App/App/
   ```
2. In Xcode, make sure both files are members of the **App** target (the Swift plugin
   + the Objective-C `CAP_PLUGIN` registration macro), then `npx cap sync ios` and rebuild.
3. Add the **In-App Purchase** capability to the App target. StoreKit 2 needs iOS 15+
   (the shell already targets `IPHONEOS_DEPLOYMENT_TARGET = 15.0`).

The TS client (`@crimson-bench/core/mobile-iap`) auto-discovers the plugin by the
registered name **`CbStoreKit`** — no extra JS wiring. It renders real buy buttons only
under the Capacitor iOS shell; web + Android are unchanged (they keep the Stripe flow).

## App Store Connect products (create with these exact ids)

Product-id convention (shared across all 7 apps): `com.aidisputeengine.app.tokens.{small,medium,large}`
(consumables) and `com.aidisputeengine.app.sub.{tier}` (auto-renewing subs). Prices are set
in ASC (store-localized); the **token grant per product** is set in the shared wallet config
(`cb-wallet` → `src/lib/iap/config.ts`), mirroring the current Stripe pricing:

| Product id | Type | Mirrors (Stripe) | Price | Wallet grant |
|---|---|---|---|---|
| `com.aidisputeengine.app.tokens.small`  | consumable | ~entry top-up | $4.99 | ~1 AI letter *(proposed — owner sets grant)* |
| `com.aidisputeengine.app.tokens.medium` | consumable | "AI letter" ($12.99) | $12.99 | ~3 AI letters *(proposed)* |
| `com.aidisputeengine.app.tokens.large`  | consumable | best value bundle | $24.99 | ~7 AI letters *(proposed)* |
| `com.aidisputeengine.app.sub.basic`  | auto-renew | Basic  | $9.99/mo  | Basic entitlement + 3 letters/mo |
| `com.aidisputeengine.app.sub.pro`    | auto-renew | Pro    | $14.99/mo | Pro entitlement (unlimited) |
| `com.aidisputeengine.app.sub.family` | auto-renew | Family | $24.99/mo | Family entitlement (5 members) |
| `com.aidisputeengine.app.sub.firm`   | auto-renew | Firm   | $49.99/mo | Firm entitlement (all tools) |

Apple price points are the nearest `.99` tier to the web price (Firm $49 → $49.99).
Free ($0) and Enterprise (custom) are **not** IAP products. Confirm the final per-pack
token grants with the owner before creating the ASC products.

## Server notifications

Point **App Store Server Notifications V2** (ASC → this app) at the wallet:
`https://cb-wallet-crimson-bench1.vercel.app/api/iap/apple/notifications`
(renewals, refunds, revokes reconcile the wallet balance; see the wallet hand-over).

## Flow (StoreKit 2 → shared wallet)

1. `getProducts({ productIds })` → store-localized prices.
2. `purchase({ productId })` → native sheet → `{ status, productId, jws, transactionId }`
   where `jws = VerificationResult.jwsRepresentation` (the signed representation).
3. Client POSTs `{ appId:"dis", productId, signedTransactionInfo: jws }` with the Clerk
   user JWT to `/api/iap/apple/credit`.
4. `finish({ transactionId })` **only after HTTP 200** — otherwise StoreKit re-delivers.
5. `Transaction.updates` + `currentEntitlements` drain to the same endpoint (dedup by
   Apple `transactionId`). The wallet service token never ships in the binary.
