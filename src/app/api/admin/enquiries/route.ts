import { NextResponse } from "next/server";
import { adminEnquiryUpdateSchema, getFirstZodError } from "@/lib/validation";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: user ? 403 : 401 });
  }

  try {
    const body = await request.json();
    const parsed = adminEnquiryUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const info = getDb()
      .prepare(
        `UPDATE enquiries SET status = ?, updated_at = datetime('now') WHERE id = ?`
      )
      .run(parsed.data.status, parsed.data.id);

    if (info.changes === 0) {
      return NextResponse.json({ error: "Enquiry not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not update enquiry." }, { status: 500 });
  }
}
