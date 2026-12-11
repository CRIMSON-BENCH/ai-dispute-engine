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
