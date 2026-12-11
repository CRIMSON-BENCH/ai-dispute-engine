import { PlayCircle } from "lucide-react";

/**
 * Hero demo-video slot (Look DoD). Drop a hosted clip (Vercel Blob) or an embed into the
 * container when the demo is produced; the slot is styled and in place now.
 */
export function DemoVideo() {
  return (
    <section className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6">
        <div className="relative aspect-video overflow-hidden rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-brand-900 shadow-sm dark:border-slate-700">
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-white">
            <PlayCircle className="h-16 w-16 opacity-90" aria-hidden />
            <p className="text-sm text-slate-200">See how it works — 60-second demo</p>
          </div>
        </div>
      </div>
    </section>
  );
}
