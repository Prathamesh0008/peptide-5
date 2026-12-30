import { NextResponse } from "next/server";
import { getFirstZodError, profileUpdateSchema } from "@/lib/validation";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  try {
    const body = await request.json();
    const parsed = profileUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    getDb()
      .prepare(
        `UPDATE users SET name = ?, phone = ?, institution = ?, updated_at = datetime('now') WHERE id = ?`
      )
      .run(
        parsed.data.name,
        parsed.data.phone ?? "",
        parsed.data.institution ?? "",
        user.id
      );

    return NextResponse.json({
      user: {
        ...user,
        name: parsed.data.name,
        phone: parsed.data.phone ?? "",
        institution: parsed.data.institution ?? "",
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not update profile." }, { status: 500 });
  }
}
