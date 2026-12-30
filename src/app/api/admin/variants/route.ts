import { NextResponse } from "next/server";
import { adminVariantUpdateSchema, getFirstZodError } from "@/lib/validation";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: user ? 403 : 401 });
  }

  try {
    const body = await request.json();
    const parsed = adminVariantUpdateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const info = getDb()
      .prepare(
        `UPDATE product_variants
         SET label = ?, price_paise = ?, compare_at_paise = ?, stock_qty = ?,
             low_stock_threshold = ?, active = ?, updated_at = datetime('now')
         WHERE id = ?`
      )
      .run(
        parsed.data.label,
        parsed.data.pricePaise,
        parsed.data.compareAtPaise,
        parsed.data.stockQty,
        parsed.data.lowStockThreshold,
        parsed.data.active ? 1 : 0,
        parsed.data.id
      );

    if (info.changes === 0) {
      return NextResponse.json({ error: "Variant not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not update variant." }, { status: 500 });
  }
}
