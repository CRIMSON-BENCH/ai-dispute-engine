import type { Metadata } from "next";
import { SignUp } from "@clerk/nextjs";
import { LegalConsent } from "@crimson-bench/core/legal";
import { SITE } from "@/lib/site";
import { clerkConfigured as isClerkConfigured } from "@/lib/clerk-config";

// Clerk is the only auth. force-dynamic so the build never prerenders Clerk without keys.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Create account",
  description: "Create a free account to preview your first demand letter. No card required.",
};

const clerkConfigured = isClerkConfigured();

export default function SignUpPage() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center gap-6 bg-white px-4 py-12 dark:bg-slate-950">
      <div className="w-full max-w-md">
        <h1 className="text-2xl font-bold">Create your account</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Preview any letter free. {SITE.appName} is self-help software — not a law firm.
        </p>
        {/* Versioned, timestamped legal consent — the key UPL protection (BUILD-SPEC §3.6). */}
        <div className="mt-6">
          <LegalConsent appName={SITE.appName} termsHref="/terms" privacyHref="/privacy" />
        </div>
      </div>
      {clerkConfigured ? (
        <SignUp path="/signup" routing="path" signInUrl="/login" fallbackRedirectUrl="/account" />
      ) : (
        <p className="max-w-md text-center text-sm text-slate-500">
          Accounts come online as soon as sign-in is configured. In the meantime you can browse
          every dispute, guide, and template for free.
        </p>
      )}
    </div>
  );
}
