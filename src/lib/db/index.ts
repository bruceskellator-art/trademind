import { getDb } from "@/lib/db/connection";
import { ensureSeeded } from "@/lib/db/seed";
import type { DB } from "@/lib/db/connection";

let seeded = false;

/** Return the process-wide DB singleton, seeding demo data once if in demo mode. */
export function getSeededDb(): DB {
  const db = getDb();
  if (!seeded) {
    ensureSeeded(db);
    seeded = true;
  }
  return db;
}

/** Reset the seeded flag (test helper — mirrors __resetDbSingleton). */
export function __resetSeededFlag(): void {
  seeded = false;
}
