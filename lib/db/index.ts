// Server-only database access, backed by Cloudflare D1 (SQLite) through the `DB` binding.
// Never import this from a "use client" file.
//
// Schema lives in ./migrations/*.sql and is applied with `wrangler d1 migrations apply`
// (`npm run db:migrate:local` for `next dev`, `npm run db:migrate:remote` for production; CI does the latter).
//
// Service code is written in Postgres-flavoured SQL ($1 params, now(), = ANY($1::int[]), FOR UPDATE).
// `translate()` below rewrites those few constructs for SQLite so queries stay readable.
import { getCloudflareContext } from "@opennextjs/cloudflare";

/** The slice of Cloudflare's D1 API used here (avoids pulling workers-types' globals into DOM code). */
interface D1Database {
  prepare(sql: string): { bind(...values: unknown[]): { all<T>(): Promise<{ results: T[] }> } };
}

export interface Queryable {
  /** One parameterised statement ($1, $2…). */
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
}

export interface Db extends Queryable {
  /**
   * Runs `fn` against the database. D1 has no interactive transactions, so this is NOT atomic:
   * writes apply immediately and are not rolled back if `fn` throws. Validate before writing.
   */
  tx<T>(fn: (q: Queryable) => Promise<T>): Promise<T>;
}

const NOW = "strftime('%Y-%m-%dT%H:%M:%fZ', 'now')";

/** Postgres-flavoured SQL → SQLite. Only the constructs this codebase uses. */
export function translate(sql: string): string {
  return expandAny(sql)
    .replace(/\bnow\(\)/gi, NOW)
    .replace(/\s+FOR UPDATE(?:\s+OF\s+\w+)?/gi, "")
    .replace(/::\w+(?:\[\])?/g, "")
    .replace(/\$(\d+)/g, "?$1");
}

// `= ANY($n::int[])` → membership in a JSON array parameter (arrays are bound as JSON text).
function expandAny(sql: string): string {
  return sql.replace(/=\s*ANY\(\s*(\$\d+)(?:::\w+\[\])?\s*\)/gi, (_m, p: string) => `IN (SELECT value FROM json_each(${p}))`);
}

const bind = (v: unknown): unknown =>
  v === undefined ? null : typeof v === "boolean" ? (v ? 1 : 0) : Array.isArray(v) ? JSON.stringify(v) : v;

/** D1 errors for constraint violations → the Postgres code the service layer checks for. */
function wrapError(err: unknown): never {
  const msg = err instanceof Error ? err.message : String(err);
  if (/UNIQUE constraint failed/i.test(msg)) throw Object.assign(err instanceof Error ? err : new Error(msg), { code: "23505" });
  throw err;
}

async function run<T>(d1: D1Database, sql: string, params: unknown[]): Promise<T[]> {
  try {
    const res = await d1.prepare(translate(sql)).bind(...params.map(bind)).all<T>();
    return res.results;
  } catch (err) {
    return wrapError(err);
  }
}

export async function db(): Promise<Db> {
  const { env } = await getCloudflareContext({ async: true });
  const d1 = (env as { DB?: D1Database }).DB;
  if (!d1) throw new Error("D1 binding `DB` is missing. Check wrangler.jsonc and run the migrations (see docs/DEPLOY_CLOUDFLARE.md).");
  const q: Queryable = { query: <T,>(sql: string, params: unknown[] = []) => run<T>(d1, sql, params) };
  return { ...q, tx: (fn) => fn(q) };
}

/** ISO string for a timestamp column (stored as ISO text). */
export function iso(v: unknown): string | null {
  if (v == null) return null;
  return v instanceof Date ? v.toISOString() : String(v);
}
