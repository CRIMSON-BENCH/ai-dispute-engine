import { NextResponse } from "next/server";
import { createProtectedMiddleware } from "@crimson-bench/core/auth";

// Clerk is the only auth (BUILD-SPEC §3.2). Public by default so the 30K+ SEO pages stay
// crawlable; only the app/account/vault areas and AI/tool/vault APIs require sign-in.
const PROTECTED = [
  "/account(.*)",
  "/dashboard(.*)",
  "/vault(.*)",
  "/api/ai(.*)",
  "/api/tools(.*)",
  "/api/vault(.*)",
  "/api/mail(.*)",
];

// cb-core's Clerk middleware THROWS when keys are missing (it does not no-op). This app is a
// redeploy meant to come back online immediately, so until the owner adds Clerk keys the
// middleware is a pass-through — the public site works, and auth engages the moment keys land.
const clerkConfigured = Boolean(
  process.env.CLERK_SECRET_KEY && process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
);

export default clerkConfigured
  ? createProtectedMiddleware(PROTECTED)
  : () => NextResponse.next();

// `config` must be a statically-analyzable literal (Next can't read an imported identifier).
export const config = {
  matcher: [
    // Skip Next internals + static files unless referenced in search params.
    "/((?!_next|[^?]*\\.(?:html?|css|js(?!on)|jpe?g|webp|png|gif|svg|ttf|woff2?|ico|csv|docx?|xlsx?|zip|webmanifest)).*)",
    // Always run for API routes.
    "/(api|trpc)(.*)",
  ],
};
