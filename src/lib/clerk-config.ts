// Clerk is "configured" only when BOTH keys are present AND correctly formed. A malformed value
// (placeholder, wrong, or whitespace-wrapped) MUST count as NOT configured — otherwise Clerk's
// middleware and <ClerkProvider> throw "Publishable key not valid (expected pk_test_/pk_live_)"
// at the edge and at render, which 500s the entire site, public pages included. Validating the
// format here keeps the public site + 30K-page catalog online and lets auth engage automatically
// the moment valid keys land. A presence-only check (truthy string) was the go-live outage cause.
export function clerkConfigured(): boolean {
  const pk = process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY?.trim() ?? "";
  const sk = process.env.CLERK_SECRET_KEY?.trim() ?? "";
  return /^pk_(test|live)_\S+$/.test(pk) && /^sk_(test|live)_\S+$/.test(sk);
}
