"use client";

import { useState } from "react";
import { LEGAL_VERSION } from "@crimson-bench/core/legal";
import { SITE } from "@/lib/site";

/**
 * Per-run acknowledgment (owner's SET 3 choice): the user confirms, before each AI legal
 * output, that this is self-help software and not legal advice. The Features lane wires this
 * ahead of every generate() call and posts the acknowledgment to /api/legal/consent
 * (scope "tool"). Controlled via `onChange` so the tool can gate its run button.
 */
export function PerRunConsent({
  onChange,
  className = "",
}: {
  onChange?: (accepted: boolean) => void;
  className?: string;
}) {
  const [checked, setChecked] = useState(false);
  return (
    <label
      className={`flex cursor-pointer items-start gap-2 text-sm text-slate-600 dark:text-slate-400 ${className}`}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => {
          setChecked(e.target.checked);
          onChange?.(e.target.checked);
        }}
        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
      />
      <span>
        I understand {SITE.appName} is not a law firm, this is not legal advice, and I am
        preparing my own document. <span className="text-slate-400">(v{LEGAL_VERSION})</span>
      </span>
    </label>
  );
}
