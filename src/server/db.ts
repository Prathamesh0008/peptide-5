import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { getDatabasePath, isLiveMode, isServerless } from "./env";
import { runMigrations } from "./schema";
import { seedDatabase } from "./seed-data";

let cachedDb: Database.Database | null = null;
let cachedPath: string | null = null;

export function getDb(): Database.Database {
  const dbPath = getDatabasePath();
  if (cachedDb && cachedPath === dbPath && cachedDb.open) {
    return cachedDb;
  }

  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");

  runMigrations(db);

  // On ephemeral serverless environments (e.g. Vercel /tmp), initialize demo
  // inventory automatically when the fresh container DB is empty.
  if (isServerless() && !isLiveMode()) {
    const row = db
      .prepare("SELECT COUNT(*) as c FROM categories")
      .get() as { c: number };
    if (row.c === 0) {
      seedDatabase(db);
    }
  }

  cachedDb = db;
  cachedPath = dbPath;
  return db;
}

export function closeDb(): void {
  if (cachedDb && cachedDb.open) {
    cachedDb.close();
  }
  cachedDb = null;
  cachedPath = null;
}

export function createIsolatedDb(dbPath: string): Database.Database {
  fs.mkdirSync(path.dirname(dbPath), { recursive: true });
  const db = new Database(dbPath);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");
  db.pragma("busy_timeout = 5000");
  runMigrations(db);
  return db;
}
