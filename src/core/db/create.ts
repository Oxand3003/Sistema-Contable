import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import * as schema from "./schema";

export type Schema = typeof schema;
export type DB = PgDatabase<PgQueryResultHKT, Schema>;
/** Transacción o conexión: los repositorios aceptan cualquiera de las dos. */
export type Executor = Pick<DB, "select" | "insert" | "update" | "delete" | "execute" | "query">;

/**
 * Con DATABASE_URL → PostgreSQL real (producción, Neon, Supabase, Docker…).
 * Sin DATABASE_URL → PGlite: PostgreSQL embebido en ./.data, ideal para desarrollo.
 */
export async function createDatabase(): Promise<DB> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const { Pool } = await import("pg");
    const { drizzle } = await import("drizzle-orm/node-postgres");
    const pool = new Pool({ connectionString: url, max: Number(process.env.DATABASE_POOL_MAX ?? 10) });
    return drizzle(pool, { schema }) as unknown as DB;
  }
  if (process.env.NODE_ENV === "production" && !process.env.ALLOW_PGLITE) {
    throw new Error("DATABASE_URL es obligatorio en producción.");
  }
  const { PGlite } = await import("@electric-sql/pglite");
  const { drizzle } = await import("drizzle-orm/pglite");
  const dir = process.env.PGLITE_DIR ?? "./.data/pglite";
  // La carpeta no viene en el zip/repositorio: se crea la primera vez.
  (await import("node:fs")).mkdirSync(dir, { recursive: true });
  const client = new PGlite(dir);
  return drizzle(client, { schema }) as unknown as DB;
}
