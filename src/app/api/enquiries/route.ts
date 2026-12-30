import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { contactEnquirySchema, getFirstZodError } from "@/lib/validation";
import { getDb } from "@/server/db";
import { buildMailFooter, sendMailPreview } from "@/server/providers/mail";
import { checkRateLimit, getClientKey } from "@/server/rate-limit";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "enquiries"), 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many submissions. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = contactEnquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const data = parsed.data;
    const db = getDb();

    // Prevent accidental duplicate submissions within same type/email/target
    const dedupeKey =
      data.dedupeKey ||
      `${data.type}:${data.email}:${data.batchCode || data.variantId || data.subject}`.slice(
        0,
        120
      );

    const existing = db
      .prepare(`SELECT id, status FROM enquiries WHERE dedupe_key = ?`)
      .get(dedupeKey) as { id: string; status: string } | undefined;

    if (existing) {
      return NextResponse.json({
        ok: true,
        duplicate: true,
        id: existing.id,
        message: "We already have this request logged in the demo queue.",
      });
    }

    const id = crypto.randomUUID();
    db.prepare(
      `
      INSERT INTO enquiries (id, type, name, email, phone, subject, batch_code, variant_id, message, status, dedupe_key)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'open', ?)
    `
    ).run(
      id,
      data.type,
      data.name,
      data.email,
      data.phone,
      data.subject,
      data.batchCode,
      data.variantId,
      data.message,
      dedupeKey
    );

    const mailKind =
      data.type === "restock"
        ? "restock_request"
        : data.type === "batch_request"
          ? "batch_request"
          : "contact_ack";

    await sendMailPreview({
      kind: mailKind,
      to: data.email,
      subject: `Saved ${data.type.replace("_", " ")} request (${id.slice(0, 8)})`,
      bodyText: [
        `Type: ${data.type}`,
        data.name ? `Name: ${data.name}` : "",
        data.batchCode ? `Batch code: ${data.batchCode}` : "",
        data.variantId ? `Variant ID: ${data.variantId}` : "",
        data.subject ? `Subject: ${data.subject}` : "",
        data.message ? `\n${data.message}` : "",
        buildMailFooter(),
      ]
        .filter(Boolean)
        .join("\n"),
      meta: { enquiryId: id, type: data.type },
    });

    return NextResponse.json(
      {
        ok: true,
        duplicate: false,
        id,
        message:
          data.type === "newsletter"
            ? "Subscribed to the local demo digest (saved in SQLite)."
            : data.type === "restock"
              ? "Restock alert saved and logged to the local outbox."
              : data.type === "batch_request"
                ? "Batch-document request saved for admin review."
                : "Request saved to the local demo desk.",
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Could not save request." }, { status: 500 });
  }
}
