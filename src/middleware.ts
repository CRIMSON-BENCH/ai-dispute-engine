import { NextResponse } from "next/server";
import { createProtectedMiddleware } from "@crimson-bench/core/auth";
import { clerkConfigured } from "@/lib/clerk-config";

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

// cb-core's Clerk middleware THROWS when keys are missing OR malformed (it does not no-op), which
// 500s every route. clerkConfigured() validates the key FORMAT (not mere presence), so an invalid
// key degrades to a pass-through: the public site + 30K-page catalog stay up, and auth engages the
// moment valid keys land. (A presence-only check here was the go-live outage.)
export default clerkConfigured()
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
