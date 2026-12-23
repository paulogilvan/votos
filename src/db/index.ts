import "server-only";
import { drizzle, type PostgresJsDatabase } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import { getServerEnv } from "@/lib/env";
import * as schema from "./schema";

export type Database = PostgresJsDatabase<typeof schema>;

// Reaproveita a conexão entre recarregamentos (HMR) em desenvolvimento.
const globalForDb = globalThis as unknown as {
  __voteSql?: postgres.Sql;
  __voteDb?: Database;
};

/** Retorna a instância singleton do Drizzle, criada na primeira chamada. */
export function getDb(): Database {
  if (globalForDb.__voteDb) return globalForDb.__voteDb;

  const env = getServerEnv();
  const client =
    globalForDb.__voteSql ??
    postgres(env.DATABASE_URL, {
      max: env.NODE_ENV === "production" ? 10 : 5,
      prepare: true,
    });

  const db = drizzle(client, { schema });

  globalForDb.__voteSql = client;
  globalForDb.__voteDb = db;
  return db;
}

export { schema };
