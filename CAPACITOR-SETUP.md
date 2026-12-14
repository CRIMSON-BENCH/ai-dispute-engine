# Capacitor — iOS, Android & desktop

AI Dispute Engine is an SSR app (30K+ pages + API routes on Vercel), so the native apps are a
thin shell that loads the live site via `server.url` in `capacitor.config.ts`. Nothing is
re-exported into the bundle; `www/` is just the offline splash.

## One-time: add the native platforms (on a machine with the toolchains)

```
npm install
npx cap add ios        # needs Xcode + CocoaPods (macOS)
npx cap add android    # needs Android Studio + JDK 17
npx cap sync
```

This generates the `ios/` and `android/` projects. Commit them to the repo once created.

## Open & run

```
npm run cap:ios        # opens Xcode → run on a simulator or device
npm run cap:android    # opens Android Studio → run on an emulator or device
```

Because `server.url` points at `https://www.aidisputeengine.com`, the app shows the live site —
ship a web update and every installed app updates with it (no store resubmission for web changes).

## Store submission

- **iOS:** the bundle id is `com.aidisputeengine.app` (matches the existing App Store Connect record 6802127587); add signing in Xcode, archive, upload to App Store Connect.
- **Android:** set `applicationId`, generate a signed AAB in Android Studio, upload to Play Console.

## Desktop (.dmg / .exe)

Two supported paths:

1. **PWA / installable web app** — the site is already installable; wrap with the OS "Install app" option.
2. **Electron** — add `@capacitor-community/electron` (`npx cap add @capacitor-community/electron`) and build a `.dmg` / `.exe`, pointing the window at the same `server.url`.

## Notes

- Deep links / universal links: configure the associated-domains entitlement (iOS) and
  `assetlinks.json` (Android) for `aidisputeengine.com`.
- Clerk works in the WebView via the hosted site; no native auth SDK needed for this shell.
