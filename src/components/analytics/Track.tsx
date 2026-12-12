"use client";

import { useEffect } from "react";
import { track } from "@vercel/analytics";

/**
 * Fire a single Vercel Analytics custom event on mount. Used to mark conversion steps
 * (signup → checkout → paid). Best-effort: a missing/blocked analytics script never throws.
 *
 * Server components decide *whether* to render this (e.g. only on a first signup or a
 * ?checkout=success landing), so the event is deduped at the source and this stays a thin
 * client shim — no useSearchParams, so it never forces a static page to render dynamically.
 */
export function TrackEvent({
  name,
  data,
}: {
  name: string;
  data?: Record<string, string | number | boolean | null>;
}) {
  useEffect(() => {
    try {
      track(name, data);
    } catch {
      /* analytics is best-effort */
    }
    // Fire exactly once on mount; the parent controls when this component exists.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  return null;
}
