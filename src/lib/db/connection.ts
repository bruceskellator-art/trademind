import Database from "better-sqlite3";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { databasePath } from "@/lib/config";
import { SCHEMA_SQL } from "@/lib/db/schema";

export type DB = Database.Database;

let singleton: DB | null = null;

function applyPragmasAndSchema(db: DB): void {
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.exec(SCHEMA_SQL);
}

/**
 * Open a database at an explicit path (or in-memory with ":memory:").
 * Used by tests to obtain isolated databases.
 */
export function openDatabase(path: string): DB {
  if (path !== ":memory:") {
    mkdirSync(dirname(path), { recursive: true });
  }
  const db = new Database(path);
  applyPragmasAndSchema(db);
  return db;
}

/** Process-wide database singleton at the configured path. */
export function getDb(): DB {
  if (!singleton) {
    singleton = openDatabase(databasePath());
  }
  return singleton;
}

/** Reset the singleton (test helper). */
export function __resetDbSingleton(): void {
  if (singleton) {
    singleton.close();
    singleton = null;
  }
}
