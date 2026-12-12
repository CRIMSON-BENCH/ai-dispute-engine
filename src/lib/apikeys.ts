import { randomBytes } from "node:crypto";
import { query, hasDb } from "./db";

// Public API auth (BUILD-SPEC §3.9). Keys are "ade_..." and map to a Clerk user id; the user's
// token wallet is what gets metered on each call.
export async function userIdForApiKey(req: Request): Promise<string | null> {
  const auth = req.headers.get("authorization") ?? "";
  const m = auth.match(/^Bearer\s+(ade_[A-Za-z0-9_-]{12,})$/);
  if (!m || !hasDb()) return null;
  const rows = await query<{ user_id: string }>(
    `SELECT user_id FROM api_keys WHERE key = $1 AND revoked_at IS NULL LIMIT 1`,
    [m[1]],
  );
  return rows[0]?.user_id ?? null;
}

// A listed key — never the secret itself, only a non-reversible preview (last 4 chars).
export type ApiKeyRow = {
  id: string;
  label: string | null;
  last4: string;
  createdAt: string;
  revokedAt: string | null;
};

/** Mint a new "ade_" key for a user. Returns the plaintext key ONCE (store it, never shown again). */
export async function createApiKey(
  userId: string,
  label?: string,
): Promise<{ id: string; key: string } | null> {
  if (!hasDb()) return null;
  // 24 random bytes → 32 url-safe chars, matching the userIdForApiKey regex (ade_[A-Za-z0-9_-]{12,}).
  const key = `ade_${randomBytes(24).toString("base64url")}`;
  const rows = await query<{ id: string }>(
    `INSERT INTO api_keys (key, user_id, label) VALUES ($1, $2, $3) RETURNING id::text`,
    [key, userId, label?.trim().slice(0, 80) || null],
  );
  const id = rows[0]?.id;
  return id ? { id: String(id), key } : null;
}

/** The user's keys, most recent first — masked (never returns the secret). */
export async function listApiKeys(userId: string): Promise<ApiKeyRow[]> {
  if (!hasDb()) return [];
  const rows = await query<{
    id: string;
    key: string;
    label: string | null;
    created_at: string;
    revoked_at: string | null;
  }>(
    `SELECT id::text, key, label, created_at::text, revoked_at::text
       FROM api_keys WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50`,
    [userId],
  );
  return rows.map((r) => ({
    id: String(r.id),
    label: r.label,
    last4: r.key.slice(-4),
    createdAt: r.created_at,
    revokedAt: r.revoked_at,
  }));
}

/** Revoke one of the user's keys. Scoped to the owner; returns true if a live key was revoked. */
export async function revokeApiKey(userId: string, id: string): Promise<boolean> {
  if (!hasDb()) return false;
  const rows = await query<{ id: string }>(
    `UPDATE api_keys SET revoked_at = now()
       WHERE id::text = $1 AND user_id = $2 AND revoked_at IS NULL RETURNING id::text`,
    [id, userId],
  );
  return rows.length > 0;
}
