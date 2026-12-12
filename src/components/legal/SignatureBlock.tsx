"use client";

import { useState } from "react";
import Link from "next/link";
import { PenLine, CheckCircle2 } from "lucide-react";

export interface Signature {
  name: string;
  dateISO: string;
}

// Self-adopted electronic signature. The user types and adopts their own signature, which stamps
// into the court-ready packet. This is self-sign only — getting the OTHER party to counter-sign a
// binding agreement needs a signing provider (owner-gated) and, for important matters, an attorney.
export function SignatureBlock({ onSign }: { onSign: (sig: Signature | null) => void }) {
  const [name, setName] = useState("");
  const [signed, setSigned] = useState<Signature | null>(null);

  function sign() {
    const n = name.trim();
    if (!n) return;
    const s: Signature = { name: n, dateISO: new Date().toISOString() };
    setSigned(s);
    onSign(s);
  }
  function clear() {
    setSigned(null);
    onSign(null);
  }

  if (signed) {
    const when = new Date(signed.dateISO).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
    return (
      <div className="rounded-2xl border border-green-200 bg-green-50 p-5 dark:border-green-900 dark:bg-green-950/30">
        <div className="flex items-center gap-2 text-sm font-semibold text-green-800 dark:text-green-300">
          <CheckCircle2 className="h-5 w-5" aria-hidden />
          Signed — it&apos;s in your packet
        </div>
        <p className="mt-2 font-[cursive] text-2xl text-slate-900 dark:text-white">{signed.name}</p>
        <p className="mt-1 text-xs text-slate-500">
          Electronically signed by {signed.name} on {when}. A fully executed agreement is signed by
          all parties — for a binding settlement, have the other side sign too.{" "}
          <Link href="/lawyer-referral" className="font-medium text-brand-700 underline dark:text-brand-400">
            Talk to an attorney
          </Link>{" "}
          for anything high-value.
        </p>
        <button onClick={clear} className="mt-3 text-xs font-medium text-slate-500 hover:underline">
          Remove signature
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-700 dark:bg-slate-900">
      <div className="flex items-center gap-2 text-sm font-semibold text-slate-900 dark:text-white">
        <PenLine className="h-5 w-5 text-brand-600" aria-hidden />
        Sign this document
      </div>
      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
        Adopt your signature to stamp it into your downloadable packet. Self-sign only — the other
        party signs their own copy.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <input
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-600 dark:bg-slate-800"
          placeholder="Type your full legal name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          onClick={sign}
          disabled={!name.trim()}
          className="shrink-0 rounded-lg bg-brand-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-700 disabled:opacity-50"
        >
          Adopt &amp; sign
        </button>
      </div>
    </div>
  );
}
