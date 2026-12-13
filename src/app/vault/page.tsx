import type { Metadata } from "next";
import Link from "next/link";
import { FileText } from "lucide-react";
import { requireUser } from "@crimson-bench/core/auth";
import { query, hasDb } from "@/lib/db";
import { UplDisclaimer } from "@/components/legal/UplDisclaimer";
import { clerkConfigured as isClerkConfigured } from "@/lib/clerk-config";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Document vault" };

const clerkConfigured = isClerkConfigured();

interface Doc {
  id: string;
  label: string;
  created_at: string | null;
}

function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="bg-white dark:bg-slate-950">
      <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="text-3xl font-bold tracking-tight">Document vault</h1>
        <p className="mt-2 text-slate-600 dark:text-slate-400">
          Every letter and analysis you generate is saved here, privately and securely.
        </p>
        <div className="mt-8">{children}</div>
        <UplDisclaimer className="mt-10" />
      </div>
    </div>
  );
}

export default async function VaultPage() {
  if (!clerkConfigured) {
    return (
      <Shell>
        <p className="text-sm text-slate-500">
          Your secure vault comes online with sign-in. In the meantime,{" "}
          <Link href="/disputes" className="text-brand-700 underline dark:text-brand-400">
            explore the tools
          </Link>
          .
        </p>
      </Shell>
    );
  }

  const userId = await requireUser();
  let docs: Doc[] = [];
  if (hasDb()) {
    docs = await query<Doc>(
      `SELECT d.id, d.label, d.created_at
       FROM documents d JOIN matters m ON m.id = d.matter_id
       WHERE m.user_id = $1
       ORDER BY d.created_at DESC
       LIMIT 100`,
      [userId],
    );
  }

  if (docs.length === 0) {
    return (
      <Shell>
        <div className="rounded-2xl border border-dashed border-slate-300 p-10 text-center dark:border-slate-700">
          <p className="text-sm text-slate-500">
            No documents yet. Generate your first one with the{" "}
            <Link href="/tools/demand-letter" className="text-brand-700 underline dark:text-brand-400">
              Demand Letter Generator
            </Link>
            .
          </p>
        </div>
      </Shell>
    );
  }

  return (
    <Shell>
      <ul className="divide-y divide-slate-200 rounded-2xl border border-slate-200 dark:divide-slate-700 dark:border-slate-700">
        {docs.map((d) => (
          <li key={d.id} className="flex items-center gap-3 p-4">
            <FileText className="h-5 w-5 shrink-0 text-brand-600" aria-hidden />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900 dark:text-white">{d.label}</p>
              {d.created_at && (
                <p className="text-xs text-slate-500">
                  {new Date(d.created_at).toLocaleDateString("en-US", {
                    year: "numeric",
                    month: "short",
                    day: "numeric",
                  })}
                </p>
              )}
            </div>
            <a
              href={`/api/vault/${d.id}`}
              className="ml-auto shrink-0 text-xs font-medium text-brand-700 hover:underline dark:text-brand-400"
            >
              Download
            </a>
          </li>
        ))}
      </ul>
    </Shell>
  );
}
