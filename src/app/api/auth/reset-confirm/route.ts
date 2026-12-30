import { NextResponse } from "next/server";
import {
  getFirstZodError,
  passwordResetConfirmSchema,
} from "@/lib/validation";
import { consumePasswordResetToken } from "@/server/auth";
import { getDb } from "@/server/db";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = passwordResetConfirmSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const result = await consumePasswordResetToken(
      getDb(),
      parsed.data.token,
      parsed.data.newPassword
    );
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json({
      ok: true,
      message: "Password updated. Sign in with your new password.",
    });
  } catch {
    return NextResponse.json({ error: "Could not reset password." }, { status: 500 });
  }
}
