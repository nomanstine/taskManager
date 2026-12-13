import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "./schema.ts";

// `prepare: false` is needed by pooled connections such as Neon's.
const connect = () =>
  // Idle connections are closed, as serverless instances come and go.
  drizzle(postgres(process.env.DATABASE_URL!, { prepare: false, idle_timeout: 20 }), { schema, casing: "snake_case" });

export type Db = ReturnType<typeof connect>;
export type Tx = Parameters<Parameters<Db["transaction"]>[0]>[0];
export type Executor = Db | Tx;

const globalForDb = globalThis as unknown as { db?: Db };

/** Created on first use, so building the app does not need a database. */
export function db(): Db {
  return (globalForDb.db ??= connect());
}
