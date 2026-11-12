// Server-only database access. Never import this from a "use client" file.
//
// Two backends, same SQL:
//  - DATABASE_URL set   → a real Postgres server (Neon, Supabase, RDS, local Postgres…) via `pg`.
//  - DATABASE_URL unset → an embedded Postgres (PGlite) stored in ./.data/pglite, so
//    `npm run dev` works with zero setup. Data survives restarts; delete the folder to reset.
//
// Migrations in ./migrations.ts run automatically the first time the database is used.
import path from "node:path";
import { mkdirSync } from "node:fs";
import { MIGRATIONS } from "./migrations";

export interface Queryable {
  /** One parameterised statement ($1, $2…). */
  query<T = Record<string, unknown>>(sql: string, params?: unknown[]): Promise<T[]>;
}

export interface Db extends Queryable {
  /** Runs `fn` in a transaction; rolls back if it throws. */
  tx<T>(fn: (q: Queryable) => Promise<T>): Promise<T>;
  readonly kind: "postgres" | "pglite";
}

const globalForDb = globalThis as unknown as { __ppDb?: Promise<Db> };

/** The shared, migrated database handle (one per server process). */
export function db(): Promise<Db> {
  if (!globalForDb.__ppDb) {
    globalForDb.__ppDb = open().catch((err) => {
      globalForDb.__ppDb = undefined; // let the next request try again
      throw err;
    });
  }
  return globalForDb.__ppDb;
}

async function open(): Promise<Db> {
  const url = process.env.DATABASE_URL?.trim();
  const handle = url ? await openPostgres(url) : await openPglite();
  await migrate(handle);
  return handle;
}

async function openPostgres(url: string): Promise<Db & { exec(sql: string): Promise<void> }> {
  const { Pool } = await import("pg");
  const pool = new Pool({ connectionString: url, max: 5 });
  const wrap = (c: { query: (s: string, p?: unknown[]) => Promise<{ rows: unknown[] }> }): Queryable => ({
    async query<T>(sql: string, params: unknown[] = []) {
      return (await c.query(sql, params)).rows as T[];
    },
  });
  return {
    kind: "postgres",
    ...wrap(pool),
    async exec(sql: string) {
      await pool.query(sql);
    },
    async tx<T>(fn: (q: Queryable) => Promise<T>) {
      const client = await pool.connect();
      try {
        await client.query("BEGIN");
        const out = await fn(wrap(client));
        await client.query("COMMIT");
        return out;
      } catch (err) {
        await client.query("ROLLBACK").catch(() => {});
        throw err;
      } finally {
        client.release();
      }
    },
  };
}

async function openPglite(): Promise<Db & { exec(sql: string): Promise<void> }> {
  const { PGlite } = await import("@electric-sql/pglite");
  const dir = process.env.PGLITE_DIR?.trim() || path.join(process.cwd(), ".data", "pglite");
  mkdirSync(dir, { recursive: true });
  const pg = await PGlite.create(dir);
  type PgliteLike = { query: <T>(s: string, p?: unknown[]) => Promise<{ rows: T[] }> };
  const wrap = (c: PgliteLike): Queryable => ({
    async query<T>(sql: string, params: unknown[] = []) {
      return (await c.query<T>(sql, params)).rows;
    },
  });
  return {
    kind: "pglite",
    ...wrap(pg as unknown as PgliteLike),
    async exec(sql: string) {
      await pg.exec(sql);
    },
    tx<T>(fn: (q: Queryable) => Promise<T>) {
      return pg.transaction((t) => fn(wrap(t as unknown as PgliteLike)));
    },
  };
}

async function migrate(handle: Db & { exec(sql: string): Promise<void> }) {
  await handle.exec(
    "CREATE TABLE IF NOT EXISTS schema_migrations (id integer PRIMARY KEY, name text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())",
  );
  await handle.tx(async (q) => {
    // Serialise migrations if several server instances boot at once.
    await q.query("SELECT pg_advisory_xact_lock(727201)");
    const done = new Set((await q.query<{ id: number }>("SELECT id FROM schema_migrations")).map((r) => Number(r.id)));
    for (const m of MIGRATIONS) {
      if (done.has(m.id)) continue;
      for (const stmt of m.statements) await q.query(stmt);
      await q.query("INSERT INTO schema_migrations (id, name) VALUES ($1, $2)", [m.id, m.name]);
    }
  });
}

/** ISO string for a timestamptz column (drivers return Date objects). */
export function iso(v: unknown): string | null {
  if (v == null) return null;
  return v instanceof Date ? v.toISOString() : String(v);
}
