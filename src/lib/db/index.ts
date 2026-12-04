import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { readServerEnv } from "@/lib/server-env";
import * as schema from "./schema";

type Database = PostgresJsDatabase<typeof schema>;

interface DbGlobal {
  commitopiaSql?: ReturnType<typeof postgres>;
  commitopiaDb?: Database;
}

const globalForDb = globalThis as unknown as DbGlobal;

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super("DATABASE_URL is not configured.");
    this.name = "DatabaseNotConfiguredError";
  }
}

export function isDatabaseConfigured(): boolean {
  return Boolean(readServerEnv().databaseUrl);
}

export function getDb(): Database {
  const { databaseUrl } = readServerEnv();
  if (!databaseUrl) {
    throw new DatabaseNotConfiguredError();
  }

  if (globalForDb.commitopiaDb) {
    return globalForDb.commitopiaDb;
  }

  const needsSsl = /sslmode=require|neon\.tech|supabase\.co|render\.com/i.test(databaseUrl);
  const sql = postgres(databaseUrl, {
    max: 3,
    idle_timeout: 20,
    connect_timeout: 15,
    prepare: false,
    ssl: needsSsl ? "require" : false,
  });

  const db = drizzle(sql, { schema });
  globalForDb.commitopiaSql = sql;
  globalForDb.commitopiaDb = db;
  return db;
}

export { schema };
