import { NextResponse } from "next/server";
import {
  getFirstZodError,
  passwordResetRequestSchema,
} from "@/lib/validation";
import { createPasswordResetToken } from "@/server/auth";
import { getDb } from "@/server/db";
import { getSiteUrl } from "@/server/env";
import { buildMailFooter, sendMailPreview } from "@/server/providers/mail";
import { checkRateLimit, getClientKey } from "@/server/rate-limit";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "reset_req"), 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many reset requests. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = passwordResetRequestSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const db = getDb();
    const user = db
      .prepare(`SELECT id, name, email FROM users WHERE email = ?`)
      .get(parsed.data.email) as
      | { id: string; name: string; email: string }
      | undefined;

    if (user) {
      const { rawToken } = createPasswordResetToken(db, user.id);
      const resetUrl = `${getSiteUrl()}/account/reset?token=${encodeURIComponent(rawToken)}`;
      await sendMailPreview({
        kind: "password_reset",
        to: user.email,
        subject: "Password reset link (Local Demo Outbox)",
        bodyText: [
          `Hello ${user.name},`,
          "",
          "Use this one-hour link to reset your password:",
          resetUrl,
          "",
          `Reset token: ${rawToken}`,
          buildMailFooter(),
        ].join("\n"),
        meta: { expiresInMinutes: 60 },
      });
    }

    return NextResponse.json({
      ok: true,
      message:
        "If an account exists for that email, a reset preview has been written to the local demo outbox (storage/outbox/).",
    });
  } catch {
    return NextResponse.json({ error: "Could not request reset." }, { status: 500 });
  }
}
