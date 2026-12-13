import { Pool } from "pg";

// Postgres (Vercel-marketplace integration) for matters + documents + consent records.
// Everything degrades gracefully when DATABASE_URL is unset so `next build` + preview work
// before the owner provisions the DB.

let _pool: Pool | null = null;

export function hasDb(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export function getPool(): Pool | null {
  if (!hasDb()) return null;
  if (!_pool) {
    const connectionString = process.env.DATABASE_URL;
    const isLocal = /localhost|127\.0\.0\.1/.test(connectionString ?? "");
    _pool = new Pool({
      connectionString,
      max: 5,
      ssl: isLocal ? false : { rejectUnauthorized: false },
    });
  }
  return _pool;
}

export async function query<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const pool = getPool();
  if (!pool) return [];
  const res = await pool.query(text, params as unknown[]);
  return res.rows as T[];
}
