import "server-only";
import { createDatabase, type DB } from "./create";

/**
 * Conexión única por proceso. En desarrollo se guarda en globalThis para que
 * la recarga en caliente no abra conexiones nuevas en cada cambio.
 */
const globalForDb = globalThis as unknown as { __db?: Promise<DB> };

export function getDb(): Promise<DB> {
  globalForDb.__db ??= createDatabase();
  return globalForDb.__db;
}

export type { DB };
