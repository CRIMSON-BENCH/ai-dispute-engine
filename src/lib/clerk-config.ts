// Clerk is "configured" only when BOTH keys are present AND genuinely valid. A malformed value
// (placeholder, wrong, or — most commonly — wrapped with a stray newline/space during provisioning)
// MUST count as NOT configured. Otherwise Clerk's middleware and <ClerkProvider> read the RAW env
// value, throw "Publishable key not valid (expected pk_test_/pk_live_)", and 500 the whole site —
// public pages included. We validate the RAW value here (no trim — Clerk does not trim either), so a
// wrapped/garbage key degrades to a pass-through: the public site + 30K-page catalog stay up, and
// auth engages automatically the moment a clean, valid key lands. (A presence-only check, and even a
// trim-then-check, were the go-live outage: they judged a wrapped key "valid" and took the Clerk path.)

function base64ToBinary(b64: string): string {
  const norm = b64.replace(/-/g, "+").replace(/_/g, "/");
  if (typeof atob === "function") return atob(norm);
  return Buffer.from(norm, "base64").toString("binary");
}

// A real Clerk publishable key is `pk_(test|live)_` + base64 of "<frontend-api-host>$" — the decoded
// body ends with "$". This rejects both wrapping artifacts (the regex is anchored, no surrounding
// whitespace allowed) and clean-but-wrong values (body won't decode to end with "$").
function validPublishableKey(raw: string | undefined): boolean {
  if (!raw) return false;
  const m = /^pk_(?:test|live)_([A-Za-z0-9+/_=-]+)$/.exec(raw);
  if (!m) return false;
  try {
    return base64ToBinary(m[1]).endsWith("$");
  } catch {
    return false;
  }
}

function validSecretKey(raw: string | undefined): boolean {
  return !!raw && /^sk_(?:test|live)_[A-Za-z0-9]+$/.test(raw);
}

export function clerkConfigured(): boolean {
  return (
    validPublishableKey(process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY) &&
    validSecretKey(process.env.CLERK_SECRET_KEY)
  );
}
