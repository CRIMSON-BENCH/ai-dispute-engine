import { AlertTriangle } from "lucide-react";
import { UPL_SHORT } from "@/lib/legal";

/**
 * Operative UPL notice. Rendered on EVERY AI tool output and generated document
 * (owner's SET 3 choice). Server-safe. Variants: inline (default, under output),
 * banner (prominent), compact (footnote).
 */
export function UplDisclaimer({
  variant = "inline",
  text,
  className = "",
}: {
  variant?: "inline" | "banner" | "compact";
  text?: string;
  className?: string;
}) {
  const body = text ?? UPL_SHORT;

  if (variant === "compact") {
    return (
      <p className={`text-xs text-slate-500 dark:text-slate-400 ${className}`} role="note">
        ⚖ {body}
      </p>
    );
  }

  if (variant === "banner") {
    return (
      <div
        role="note"
        className={`flex gap-3 rounded-lg border-l-4 border-amber-400 bg-amber-50 p-4 text-sm text-amber-900 dark:border-amber-500 dark:bg-amber-950/40 dark:text-amber-200 ${className}`}
      >
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" aria-hidden />
        <p>{body}</p>
      </div>
    );
  }

  return (
    <div
      role="note"
      className={`rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400 ${className}`}
    >
      <span className="font-semibold text-slate-700 dark:text-slate-300">Legal notice. </span>
      {body}
    </div>
  );
}
