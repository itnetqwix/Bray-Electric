import { drizzle, type NodePgDatabase } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

type Db = NodePgDatabase<typeof schema>;

const globalForDb = globalThis as unknown as { __brayPool?: Pool; __brayDb?: Db };

/**
 * Lazily creates a pooled Postgres connection (works with Neon, Vercel Postgres
 * marketplace stores, or a local Postgres container).
 */
export function getDb(): Db {
  if (globalForDb.__brayDb) return globalForDb.__brayDb;

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error(
      "DATABASE_URL is not set. Add a Postgres connection string (see .env.example)."
    );
  }

  const pool = new Pool({
    connectionString,
    max: process.env.NODE_ENV === "production" ? 5 : 10,
    idleTimeoutMillis: 20_000,
    connectionTimeoutMillis: 10_000,
  });
  globalForDb.__brayPool = pool;
  globalForDb.__brayDb = drizzle(pool, { schema });
  return globalForDb.__brayDb;
}

export function isDbConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

export * from "./schema";
