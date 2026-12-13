import { buildConsentRecord } from "@crimson-bench/core/legal";
import { SITE } from "./site";
import { query, hasDb } from "./db";

export type ConsentScope = "signup" | "tool" | "purchase";

/**
 * Record a versioned, timestamped legal-consent row — the key UPL protection
 * (BUILD-SPEC §3.6). "signup" is captured once per user when they land post-signup;
 * "tool" is the per-run acknowledgment before each AI legal output (owner's choice).
 * Idempotent per (user, version, scope, feature). No-ops cleanly when the DB is unset.
 *
 * Returns { firstSignup } — true only the first time a user records ANY signup consent, so the
 * caller can fire the one-time account-welcome email without a separate "welcomed" flag.
 */
export async function recordConsent(input: {
  userId: string;
  scope: ConsentScope;
  feature?: string;
  ip?: string;
  userAgent?: string;
}): Promise<{ firstSignup: boolean }> {
  // Version + server timestamp are single-sourced from @crimson-bench/core/legal (0.3.1). The
  // shared record's `context` is signup|purchase; our DB `scope` column keeps the finer
  // signup|tool|purchase grain. For a purchase, bind the acknowledgement to its plan/sku ref.
  const rec = buildConsentRecord({
    userId: input.userId,
    ip: input.ip,
    userAgent: input.userAgent,
    appId: SITE.appId,
    context: input.scope === "purchase" ? "purchase" : "signup",
    ref: input.scope === "purchase" ? input.feature : undefined,
  });
  if (!hasDb()) return { firstSignup: false };
  let firstSignup = false;
  if (input.scope === "signup") {
    const prior = await query<{ one: number }>(
      `SELECT 1 AS one FROM legal_consents WHERE user_id = $1 AND scope = 'signup' LIMIT 1`,
      [rec.userId],
    );
    firstSignup = prior.length === 0;
  }
  await query(
    `INSERT INTO legal_consents (user_id, version, scope, feature, accepted_at, ip, user_agent, app_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8)
     ON CONFLICT (user_id, version, scope, feature) DO NOTHING`,
    [
      rec.userId,
      rec.version,
      input.scope,
      input.feature ?? "",
      rec.acceptedAt,
      rec.ip ?? null,
      rec.userAgent ?? null,
      rec.appId ?? SITE.appId,
    ],
  );
  return { firstSignup };
}

// Minimal matter/document scaffolds — the Features lane (vault, generators) builds on these.
export async function createMatter(
  userId: string,
  kind: string,
  title: string,
): Promise<string | null> {
  if (!hasDb()) return null;
  const rows = await query<{ id: string }>(
    `INSERT INTO matters (user_id, kind, title) VALUES ($1,$2,$3) RETURNING id`,
    [userId, kind, title],
  );
  return rows[0]?.id ?? null;
}

export async function saveDocument(
  matterId: string,
  blobUrl: string,
  label: string,
): Promise<string | null> {
  if (!hasDb()) return null;
  const rows = await query<{ id: string }>(
    `INSERT INTO documents (matter_id, blob_url, label) VALUES ($1,$2,$3) RETURNING id`,
    [matterId, blobUrl, label],
  );
  return rows[0]?.id ?? null;
}
