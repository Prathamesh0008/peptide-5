import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import type Database from "better-sqlite3";
import { getDb } from "./db";
import { getCookiePrefix, isSecureCookie } from "./env";

export type UserRole = "customer" | "admin";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  institution: string;
  role: UserRole;
  createdAt: string;
}

const SESSION_TTL_DAYS = 7;

export function getSessionCookieName(): string {
  return `${getCookiePrefix()}_session`;
}

export function hashToken(token: string): string {
  return crypto.createHash("sha256").update(token).digest("hex");
}

export function safeEqualHex(a: string, b: string): boolean {
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export async function hashPassword(password: string): Promise<string> {
  return bcrypt.hash(password, 10);
}

export async function verifyPassword(
  password: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(password, hash);
}

export function createSessionRecord(
  db: Database.Database,
  userId: string
): { rawToken: string; expiresAt: Date } {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(
    Date.now() + SESSION_TTL_DAYS * 24 * 60 * 60 * 1000
  );
  const id = crypto.randomUUID();
  db.prepare(
    `INSERT INTO sessions (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)`
  ).run(id, userId, tokenHash, expiresAt.toISOString());
  return { rawToken, expiresAt };
}

export async function setSessionCookie(
  rawToken: string,
  expiresAt: Date
): Promise<void> {
  const store = await cookies();
  store.set(getSessionCookieName(), rawToken, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isSecureCookie(),
    expires: expiresAt,
  });
}

export async function clearSessionCookie(): Promise<void> {
  const store = await cookies();
  store.set(getSessionCookieName(), "", {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    secure: isSecureCookie(),
    maxAge: 0,
  });
}

export function getUserBySessionToken(
  db: Database.Database,
  rawToken: string | undefined
): SessionUser | null {
  if (!rawToken || rawToken.length < 16) return null;
  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `
      SELECT u.id, u.name, u.email, u.phone, u.institution, u.role, u.created_at, s.expires_at
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.token_hash = ?
    `
    )
    .get(tokenHash) as
    | {
        id: string;
        name: string;
        email: string;
        phone: string;
        institution: string;
        role: UserRole;
        created_at: string;
        expires_at: string;
      }
    | undefined;

  if (!row) return null;
  if (Date.parse(row.expires_at) <= Date.now()) {
    db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(tokenHash);
    return null;
  }

  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    institution: row.institution,
    role: row.role,
    createdAt: row.created_at,
  };
}

export async function getCurrentUser(): Promise<SessionUser | null> {
  const store = await cookies();
  const rawToken = store.get(getSessionCookieName())?.value;
  if (!rawToken) return null;
  return getUserBySessionToken(getDb(), rawToken);
}

export async function revokeCurrentSession(): Promise<void> {
  const store = await cookies();
  const rawToken = store.get(getSessionCookieName())?.value;
  if (rawToken) {
    getDb()
      .prepare("DELETE FROM sessions WHERE token_hash = ?")
      .run(hashToken(rawToken));
  }
  await clearSessionCookie();
}

export function createPasswordResetToken(
  db: Database.Database,
  userId: string
): { rawToken: string; expiresAt: Date } {
  const rawToken = crypto.randomBytes(24).toString("hex");
  const tokenHash = hashToken(rawToken);
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000);
  db.prepare(
    `INSERT INTO password_reset_tokens (id, user_id, token_hash, expires_at) VALUES (?, ?, ?, ?)`
  ).run(crypto.randomUUID(), userId, tokenHash, expiresAt.toISOString());
  return { rawToken, expiresAt };
}

export async function consumePasswordResetToken(
  db: Database.Database,
  rawToken: string,
  newPassword: string
): Promise<{ ok: true; userId: string } | { ok: false; error: string }> {
  const tokenHash = hashToken(rawToken);
  const row = db
    .prepare(
      `SELECT id, user_id, expires_at, used_at FROM password_reset_tokens WHERE token_hash = ?`
    )
    .get(tokenHash) as
    | { id: string; user_id: string; expires_at: string; used_at: string | null }
    | undefined;

  if (!row || row.used_at || Date.parse(row.expires_at) <= Date.now()) {
    return { ok: false, error: "Reset link is invalid or has expired." };
  }

  const nextHash = await hashPassword(newPassword);
  const tx = db.transaction(() => {
    db.prepare(
      `UPDATE password_reset_tokens SET used_at = datetime('now') WHERE id = ?`
    ).run(row.id);
    db.prepare(
      `UPDATE users SET password_hash = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(nextHash, row.user_id);
    db.prepare(`DELETE FROM sessions WHERE user_id = ?`).run(row.user_id);
  });
  tx();

  return { ok: true, userId: row.user_id };
}
