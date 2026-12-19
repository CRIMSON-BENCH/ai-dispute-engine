import type { NextConfig } from "next";
import { fileURLToPath } from "url";
import { dirname } from "path";

const nextConfig: NextConfig = {
  // Pin the tracing root to this app (silences the local multi-lockfile root inference).
  outputFileTracingRoot: dirname(fileURLToPath(import.meta.url)),
  // Production source maps OFF — IP protection (BUILD-SPEC §3.5).
  productionBrowserSourceMaps: false,
  poweredByHeader: false,
  images: {
    unoptimized: true,
  },
  // @crimson-bench/core ships ESM+CJS; keep it external-free so Next bundles it cleanly.
  transpilePackages: ["@crimson-bench/core"],
  // cb-core's CbNav links to Clerk's default /sign-in · /sign-up; this app uses /login · /signup.
  async redirects() {
    return [
      // Consolidate the apex host onto www (both currently serve 200 → duplicate-host risk).
      // www is the canonical host used by metadataBase, the sitemap and robots.txt.
      {
        source: "/:path*",
        has: [{ type: "host", value: "aidisputeengine.com" }],
        destination: "https://www.aidisputeengine.com/:path*",
        permanent: true,
      },
      { source: "/sign-in", destination: "/login", permanent: false },
      { source: "/sign-in/:path*", destination: "/login", permanent: false },
      { source: "/sign-up", destination: "/signup", permanent: false },
      { source: "/sign-up/:path*", destination: "/signup", permanent: false },
    ];
  },
  // Universal Links: Apple requires the AASA (served from public/.well-known/) as application/json.
  async headers() {
    return [
      {
        source: "/.well-known/apple-app-site-association",
        headers: [{ key: "Content-Type", value: "application/json" }],
      },
    ];
  },
};

export default nextConfig;
