import { NextResponse } from "next/server";
import { generateWatermarkedSamplePdf } from "@/server/pdf";
import { getBatchDocumentById } from "@/server/queries";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const doc = getBatchDocumentById(id);

  if (!doc) {
    return NextResponse.json(
      { error: "Batch document record not found." },
      { status: 404 }
    );
  }
  if (doc.status !== "available") {
    return NextResponse.json(
      {
        error: `Sample document for batch ${doc.batchCode} is currently ${doc.status}. Submit a batch-document request instead.`,
      },
      { status: 404 }
    );
  }

  const bytes = await generateWatermarkedSamplePdf(doc);
  const { searchParams } = new URL(request.url);
  const inline = searchParams.get("inline") === "1";
  const safeFilename = `${doc.batchCode.replace(/[^a-z0-9_-]/gi, "-")}-sample.pdf`;

  return new NextResponse(Buffer.from(bytes), {
    status: 200,
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `${inline ? "inline" : "attachment"}; filename="${safeFilename}"`,
      "Cache-Control": "no-store",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
