import { NextResponse } from "next/server";
import { getFirstZodError, loginSchema } from "@/lib/validation";
import {
  createSessionRecord,
  setSessionCookie,
  verifyPassword,
} from "@/server/auth";
import { getDb } from "@/server/db";
import { checkRateLimit, getClientKey } from "@/server/rate-limit";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "login"), 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many sign-in attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db
      .prepare(
        `SELECT id, name, email, phone, institution, password_hash, role FROM users WHERE email = ?`
      )
      .get(parsed.data.email) as
      | {
          id: string;
          name: string;
          email: string;
          phone: string;
          institution: string;
          password_hash: string;
          role: "customer" | "admin";
        }
      | undefined;

    if (!user || !(await verifyPassword(parsed.data.password, user.password_hash))) {
      return NextResponse.json(
        { error: "Invalid email or password." },
        { status: 401 }
      );
    }

    const { rawToken, expiresAt } = createSessionRecord(db, user.id);
    await setSessionCookie(rawToken, expiresAt);

    return NextResponse.json({
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        institution: user.institution,
        role: user.role,
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not sign in." }, { status: 500 });
  }
}
