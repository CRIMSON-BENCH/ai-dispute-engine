import type { CapacitorConfig } from "@capacitor/cli";

// Native shell for the hosted SSR app (BUILD-SPEC §1; reference pattern: PolySim OS). The 30K
// SSG pages + API routes are served from Vercel, so the iOS/Android apps load the LIVE site:
// www/index.html is a splash that redirects to it, and allowNavigation keeps the WebView on the
// live domain (plus Clerk auth, Stripe, and Google OAuth) instead of kicking out to the system
// browser. The appended user-agent markers let the web app detect which app it's running in:
// the iOS build switches to FREE-COMPANION mode (hides every purchase/pricing/checkout/token-buy
// surface — App Store Guideline 3.1.1) while the Android build keeps full in-app commerce.
// See src/app/layout.tsx + src/app/globals.css.
const config: CapacitorConfig = {
  appId: "com.aidisputeengine.app",
  appName: "AI Dispute Engine",
  webDir: "www",
  server: {
    androidScheme: "https",
    allowNavigation: [
      "aidisputeengine.com",
      "*.aidisputeengine.com",
      "*.clerk.com",
      "*.clerk.accounts.dev",
      "*.stripe.com",
      "*.google.com",
      "accounts.google.com",
    ],
  },
  backgroundColor: "#0d9488",
  ios: {
    // Overlay model: the WebView extends under the status bar / Dynamic Island and the web
    // owns the insets via env(safe-area-inset-*) (globals.css) + viewport-fit=cover (layout).
    contentInset: "never",
    // Free-companion marker (Guideline 3.1.1): the site hides all purchase UI when it sees this.
    appendUserAgent: "AIDisputeiOS",
  },
  android: {
    backgroundColor: "#0d9488",
    // Android keeps full in-app commerce; the marker is for parity + analytics.
    appendUserAgent: "AIDisputeAndroid",
  },
  plugins: {
    // Status bar overlays the WebView (transparent bg, dark content icons over the light
    // header). Paired with contentInset "never", the sticky header pads itself with
    // env(safe-area-inset-top) so it never rides under the status bar / Dynamic Island.
    StatusBar: {
      overlaysWebView: true,
      style: "DARK",
      backgroundColor: "#00000000",
    },
    // Keep the native splash up until <MobileSplashGate> hides it after first paint (no white flash).
    SplashScreen: {
      launchAutoHide: false,
      backgroundColor: "#0d9488",
    },
    // Show the system banner while foregrounded; usePush's onReceived still fires for in-app UI.
    PushNotifications: {
      presentationOptions: ["badge", "sound", "alert"],
    },
  },
};

export default config;
