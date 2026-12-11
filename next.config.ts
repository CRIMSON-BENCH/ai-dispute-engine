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
};

export default nextConfig;
