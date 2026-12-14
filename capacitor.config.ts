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
  appId: "com.crimsonbench.aidisputeengine",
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
    contentInset: "always",
    // Free-companion marker (Guideline 3.1.1): the site hides all purchase UI when it sees this.
    appendUserAgent: "AIDisputeiOS",
  },
  android: {
    backgroundColor: "#0d9488",
    // Android keeps full in-app commerce; the marker is for parity + analytics.
    appendUserAgent: "AIDisputeAndroid",
  },
};

export default config;
