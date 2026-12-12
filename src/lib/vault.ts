import { createHmac, timingSafeEqual } from "crypto";
import { query, hasDb } from "./db";

// Secure document vault — read side. The private Blob holding a purchased letter is NEVER
// served by its raw URL. A download goes through an entitlement-checked reader route that
// (1) requires the signed-in owner and (2) optionally verifies a short-lived HMAC token, so
// a link can be handed out time-boxed without ever exposing the underlying blob URL.
// (Private-blob + HMAC-signed pattern — mirrors the portfolio's PolySim OS vault.)

const DEFAULT_TTL_MS = 10 * 60 * 1000; // 10 minutes

function secret(): string {
  // Dedicated signing secret in production; falls back to the Blob token so build/preview
  // never break before the owner sets VAULT_SIGNING_SECRET in Vercel.
  return (
    process.env.VAULT_SIGNING_SECRET ||
    process.env.BLOB_READ_WRITE_TOKEN ||
    "dev-insecure-vault-secret"
  );
}

function b64url(buf: Buffer): string {
  return buf.toString("base64").replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function sign(docId: string, userId: string, exp: number): string {
  return b64url(createHmac("sha256", secret()).update(`${docId}.${userId}.${exp}`).digest());
}

/** Mint a time-boxed token bound to (document, owner). Format: `${exp}.${sig}`. */
export function signVaultToken(docId: string, userId: string, ttlMs = DEFAULT_TTL_MS): string {
  const exp = Date.now() + ttlMs;
  return `${exp}.${sign(docId, userId, exp)}`;
}

/** Constant-time verify of a token against (document, owner); false if expired or tampered. */
export function verifyVaultToken(docId: string, userId: string, token: string | null): boolean {
  if (!token) return false;
  const dot = token.indexOf(".");
  if (dot <= 0) return false;
  const exp = Number(token.slice(0, dot));
  if (!Number.isFinite(exp) || exp < Date.now()) return false;
  const provided = Buffer.from(token.slice(dot + 1));
  const expected = Buffer.from(sign(docId, userId, exp));
  if (provided.length !== expected.length) return false;
  return timingSafeEqual(provided, expected);
}

export interface VaultDoc {
  id: string;
  blob_url: string;
  label: string;
}

/**
 * Entitlement gate: a document resolves ONLY when it belongs to one of this user's matters.
 * This is what makes a purchased letter re-downloadable by its buyer and no one else.
 */
export async function getUserDocument(docId: string, userId: string): Promise<VaultDoc | null> {
  if (!hasDb()) return null;
  const rows = await query<VaultDoc>(
    `SELECT d.id, d.blob_url, d.label
       FROM documents d JOIN matters m ON m.id = d.matter_id
      WHERE d.id = $1 AND m.user_id = $2
      LIMIT 1`,
    [docId, userId],
  );
  return rows[0] ?? null;
}
