import { createClient, type Client } from "@libsql/client";

/**
 * Single libsql client for the whole app.
 *
 * - Local dev:      DATABASE_URL=file:local.db   (created by `npm run db:seed`)
 * - Production:     DATABASE_URL=libsql://<db>-<org>.turso.io (+ DATABASE_AUTH_TOKEN)
 *
 * The same code path works unchanged against a remote Turso database.
 */
let _client: Client | null = null;

export function db(): Client {
  if (!_client) {
    const url = process.env.DATABASE_URL || "file:local.db";
    const authToken = process.env.DATABASE_AUTH_TOKEN;
    _client = createClient({
      url,
      ...(authToken ? { authToken } : {}),
    });
  }
  return _client;
}

export type Row = Record<string, unknown>;

/** Parameterized single-row select. Values are always bound, never interpolated. */
export async function getRow(sql: string, args: (string | number | bigint | null)[] = []): Promise<Row | null> {
  const res = await db().execute({ sql, args });
  return res.rows[0] ?? null;
}

/** Parameterized multi-row select. */
export async function getRows(sql: string, args: (string | number | bigint | null)[] = []): Promise<Row[]> {
  const res = await db().execute({ sql, args });
  return res.rows as Row[];
}

/** Parameterized insert/update/delete; returns last inserted rowid. */
export async function run(sql: string, args: (string | number | bigint | null)[] = []): Promise<number> {
  const res = await db().execute({ sql, args });
  return Number(res.lastInsertRowid ?? 0);
}

export function n(v: unknown): number {
  return typeof v === "number" ? v : Number(v ?? 0);
}

export function s(v: unknown): string {
  return typeof v === "string" ? v : v == null ? "" : String(v);
}
