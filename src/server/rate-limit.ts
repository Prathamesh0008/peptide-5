import type Database from "better-sqlite3";
import { getDb } from "./db";

export interface RateLimitResult {
  allowed: boolean;
  retryAfterSeconds: number;
}

export function checkRateLimit(
  bucketKey: string,
  maxRequests: number,
  windowMs: number,
  db: Database.Database = getDb()
): RateLimitResult {
  const now = Date.now();
  const row = db
    .prepare(
      `SELECT count, window_start_ms FROM rate_limits WHERE bucket_key = ?`
    )
    .get(bucketKey) as { count: number; window_start_ms: number } | undefined;

  if (!row || now - row.window_start_ms >= windowMs) {
    db.prepare(
      `
      INSERT INTO rate_limits (bucket_key, count, window_start_ms)
      VALUES (?, 1, ?)
      ON CONFLICT(bucket_key) DO UPDATE SET count = 1, window_start_ms = excluded.window_start_ms
    `
    ).run(bucketKey, now);
    return { allowed: true, retryAfterSeconds: 0 };
  }

  if (row.count >= maxRequests) {
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((windowMs - (now - row.window_start_ms)) / 1000)
    );
    return { allowed: false, retryAfterSeconds };
  }

  db.prepare(
    `UPDATE rate_limits SET count = count + 1 WHERE bucket_key = ?`
  ).run(bucketKey);
  return { allowed: true, retryAfterSeconds: 0 };
}

export function getClientKey(request: Request, scope: string): string {
  const fwd = request.headers.get("x-forwarded-for");
  const ip = fwd ? fwd.split(",")[0]?.trim() || "local" : "local";
  return `${scope}:${ip}`;
}
