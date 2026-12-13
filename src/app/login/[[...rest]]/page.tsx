import type { Metadata } from "next";
import { SignIn } from "@clerk/nextjs";
import { clerkConfigured as isClerkConfigured } from "@/lib/clerk-config";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Sign in to manage your disputes, letters, and document vault.",
};

const clerkConfigured = isClerkConfigured();

export default function SignInPage() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center bg-white px-4 py-12 dark:bg-slate-950">
      {clerkConfigured ? (
        <SignIn path="/login" routing="path" signUpUrl="/signup" fallbackRedirectUrl="/account" />
      ) : (
        <p className="max-w-md text-center text-sm text-slate-500">
          Sign-in comes online as soon as authentication is configured. You can browse everything
          on the site for free in the meantime.
        </p>
      )}
    </div>
  );
}
