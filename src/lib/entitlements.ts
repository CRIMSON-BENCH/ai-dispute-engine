import { query, hasDb } from "./db";

export type EntitlementKind = "plan" | "oneoff";

/** Does the user have any active subscription plan? */
export async function hasActivePlan(userId: string): Promise<boolean> {
  if (!hasDb()) return false;
  const rows = await query(
    `SELECT 1 FROM entitlements WHERE user_id=$1 AND kind='plan' AND status='active' LIMIT 1`,
    [userId],
  );
  return rows.length > 0;
}

/** Does the user own a specific one-off product (tool/letter slug)? */
export async function ownsProduct(userId: string, ref: string): Promise<boolean> {
  if (!hasDb()) return false;
  const rows = await query(
    `SELECT 1 FROM entitlements WHERE user_id=$1 AND ref=$2 AND status='active' LIMIT 1`,
    [userId, ref],
  );
  return rows.length > 0;
}

export async function recordEntitlement(e: {
  userId: string;
  kind: EntitlementKind;
  ref: string;
  status?: string;
  stripeId?: string;
}): Promise<void> {
  if (!hasDb()) return;
  await query(
    `INSERT INTO entitlements (user_id, kind, ref, status, stripe_id, updated_at)
     VALUES ($1,$2,$3,$4,$5, now())
     ON CONFLICT (user_id, kind, ref)
     DO UPDATE SET status = EXCLUDED.status, stripe_id = EXCLUDED.stripe_id, updated_at = now()`,
    [e.userId, e.kind, e.ref, e.status ?? "active", e.stripeId ?? null],
  );
}

export async function setEntitlementStatus(stripeId: string, status: string): Promise<void> {
  if (!hasDb()) return;
  await query(`UPDATE entitlements SET status=$2, updated_at=now() WHERE stripe_id=$1`, [
    stripeId,
    status,
  ]);
}
