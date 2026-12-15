# AI Dispute Engine — push notifications, deep links & native polish (Columns 2 + 3)

Turns on push + Universal Links + the native-polish UX for the Capacitor shell, via
`@crimson-bench/core/mobile-ui` (polish) and `@crimson-bench/core/mobile-push` (push + deep
links) — both inert on web. The TS wiring is in the app (`MobileAppShell`, `PushBootstrap`,
`capacitor.config.ts`, the AASA, the Android manifest). This doc covers the **native project**
steps the archive owner runs in the generated `ios/` project (which is regenerated per build).

## iOS capabilities (Signing & Capabilities, in Xcode)

1. **Entitlements:** copy `mobile/ios/App.entitlements` → `ios/App/App/App.entitlements`, then set
   the App target's `CODE_SIGN_ENTITLEMENTS = App/App.entitlements` (Build Settings), or add the
   file via Xcode which sets it for you.
2. **Push Notifications** — Signing & Capabilities → **+ Capability → Push Notifications** (adds/owns
   `aps-environment`; Xcode uses `production` for Release/archive).
3. **Background Modes** → tick **Remote notifications** (background / content-available delivery).
4. **Associated Domains** — the entitlements file already declares
   `applinks:aidisputeengine.com` + `applinks:www.aidisputeengine.com`; the capability must also be
   enabled on the target for the provisioning profile to include it.
5. Install the Capacitor plugins and sync:
   ```sh
   npm i @capacitor/push-notifications @capacitor/app @capacitor/network @capacitor/splash-screen @capacitor/haptics @capacitor/status-bar
   npx cap sync ios
   ```
   (These are declared in the app's `package.json`; `@cb/core` resolves them lazily at runtime, so a
   missing one is a graceful no-op, never a crash.)

## Universal Links — the AASA file

Served by the Next app at **`https://aidisputeengine.com/.well-known/apple-app-site-association`**
(and `www.`), from `public/.well-known/apple-app-site-association`, with
`Content-Type: application/json` (set in `next.config.ts` → `headers()`). `appID` =
`JU96628V6R.com.aidisputeengine.app`, `components: [{ "/": "*" }]` (whole-domain). Must be publicly
reachable with no redirect. Deep links route through `useDeepLinks` → the Next router (see
`PushBootstrap`).

## Splash (no white flash)

`capacitor.config.ts` sets `plugins.SplashScreen.launchAutoHide = false` so the native splash stays
up until `<MobileSplashGate>` hides it after first paint. Foreground push banners are enabled via
`plugins.PushNotifications.presentationOptions`.

## App icon + splash assets

**Placeholder — brand assets needed.** No source brand icon/splash were in the repo, so the Capacitor
scaffold placeholders remain in `ios/App/App/Assets.xcassets` (`AppIcon`, `Splash`). Add a real 1024×1024
icon + splash (teal `#0d9488` + wordmark) and regenerate the asset sets (e.g. `@capacitor/assets`)
before store submission. The in-app `<BrandSplash>` overlay (web/webview) is already branded.

## Android

- Push: FCM via `google-services.json` in `android/app/` + the Google-services Gradle plugin (owner
  provides the Firebase project / `google-services.json`). `POST_NOTIFICATIONS` permission is declared
  in `AndroidManifest.xml` (Android 13+).
- Deep links: an `android:autoVerify` intent-filter for `https` `aidisputeengine.com` +
  `www.aidisputeengine.com` is in `AndroidManifest.xml`. Host the App Links `assetlinks.json` at
  `/.well-known/assetlinks.json` with the release signing SHA-256 (owner adds after the signing key
  exists).

## Server (mother-owned)

Client POSTs the device token to `POST {wallet}/api/push/register` with the Clerk JWT (same auth as
`/api/iap/apple/credit`). The APNs `.p8` key + FCM credentials live server-side only. Notification
`data` should carry `type` (e.g. `receipt`) or an explicit `route`/`url`; `PushBootstrap`'s
`resolveRoute` maps `receipt|purchase|credit|topup → /pricing`, `account|subscription → /account`,
`reengagement|home → /`.
