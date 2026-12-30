import { NextResponse } from "next/server";
import { adminProductUpdateSchema, getFirstZodError } from "@/lib/validation";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: user ? 403 : 401 });
  }

  try {
    const body = await request.json();
    const parsed = adminProductUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = getDb();
    const cat = db
      .prepare("SELECT id FROM categories WHERE slug = ?")
      .get(parsed.data.categorySlug) as { id: string } | undefined;
    if (!cat) {
      return NextResponse.json({ error: "Unknown category." }, { status: 400 });
    }

    const info = db
      .prepare(
        `UPDATE products
         SET name = ?, short_description = ?, description = ?, category_id = ?,
             featured = ?, active = ?, batch_code = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        parsed.data.name,
        parsed.data.shortDescription,
        parsed.data.description,
        cat.id,
        parsed.data.featured ? 1 : 0,
        parsed.data.active ? 1 : 0,
        parsed.data.batchCode,
        parsed.data.id
      );

    if (info.changes === 0) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not update product." }, { status: 500 });
  }
}
