import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { adminDocumentSchema, getFirstZodError } from "@/lib/validation";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";

export async function POST(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: user ? 403 : 401 });
  }

  try {
    const body = await request.json();
    const parsed = adminDocumentSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const db = getDb();
    const product = db
      .prepare("SELECT id FROM products WHERE id = ?")
      .get(parsed.data.productId);
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const existing = db
      .prepare("SELECT id FROM batch_documents WHERE batch_code = ?")
      .get(parsed.data.batchCode) as { id: string } | undefined;

    if (existing) {
      db.prepare(
        `UPDATE batch_documents
         SET product_id = ?, status = ?, purity_demo_value = ?, issued_date = ?, summary = ?, updated_at = datetime('now')
         WHERE id = ?`
      ).run(
        parsed.data.productId,
        parsed.data.status,
        parsed.data.purityDemoValue,
        parsed.data.issuedDate,
        parsed.data.summary,
        existing.id
      );
    } else {
      db.prepare(
        `INSERT INTO batch_documents (id, product_id, batch_code, status, purity_demo_value, identity_method, issued_date, summary)
         VALUES (?, ?, ?, ?, ?, 'Synthetic admin record', ?, ?)`
      ).run(
        crypto.randomUUID(),
        parsed.data.productId,
        parsed.data.batchCode,
        parsed.data.status,
        parsed.data.purityDemoValue,
        parsed.data.issuedDate,
        parsed.data.summary
      );
    }

    db.prepare(
      `UPDATE products SET batch_code = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(parsed.data.batchCode, parsed.data.productId);

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Could not save document." }, { status: 500 });
  }
}
