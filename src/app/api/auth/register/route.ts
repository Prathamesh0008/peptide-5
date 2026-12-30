import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { getFirstZodError, registerSchema } from "@/lib/validation";
import {
  createSessionRecord,
  hashPassword,
  setSessionCookie,
} from "@/server/auth";
import { getDb } from "@/server/db";
import { checkRateLimit, getClientKey } from "@/server/rate-limit";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "register"), 12, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many attempts. Please wait before trying again." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const db = getDb();
    const existing = db
      .prepare("SELECT id FROM users WHERE email = ?")
      .get(parsed.data.email);
    if (existing) {
      return NextResponse.json(
        { error: "An account with this email already exists." },
        { status: 409 }
      );
    }

    const userId = crypto.randomUUID();
    const passwordHash = await hashPassword(parsed.data.password);
    db.prepare(
      `INSERT INTO users (id, name, email, phone, institution, password_hash, role) VALUES (?, ?, ?, ?, '', ?, 'customer')`
    ).run(
      userId,
      parsed.data.name,
      parsed.data.email,
      parsed.data.phone ?? "",
      passwordHash
    );

    const { rawToken, expiresAt } = createSessionRecord(db, userId);
    await setSessionCookie(rawToken, expiresAt);

    return NextResponse.json(
      {
        user: {
          id: userId,
          name: parsed.data.name,
          email: parsed.data.email,
          phone: parsed.data.phone ?? "",
          role: "customer",
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Registration failed." }, { status: 500 });
  }
}
