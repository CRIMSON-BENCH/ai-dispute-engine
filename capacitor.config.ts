import type { CapacitorConfig } from "@capacitor/cli";

// Native shell for the hosted SSR app (BUILD-SPEC §1). The 30K SSG pages + API routes are
// served from Vercel, so the iOS/Android apps load the live site via server.url rather than
// bundling a static export. www/ holds an offline splash fallback.
const config: CapacitorConfig = {
  appId: "com.crimsonbench.aidisputeengine",
  appName: "AI Dispute Engine",
  webDir: "www",
  server: {
    url: "https://www.aidisputeengine.com",
    cleartext: false,
    androidScheme: "https",
  },
  backgroundColor: "#0d9488",
  ios: { contentInset: "always" },
  android: { backgroundColor: "#0d9488" },
};

export default config;
