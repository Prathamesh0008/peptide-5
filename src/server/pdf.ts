import { PDFDocument, StandardFonts, degrees, rgb } from "pdf-lib";
import { siteConfig } from "@/config/site";

export interface SampleDocRecord {
  id: string;
  batchCode: string;
  productName: string;
  shortCode: string;
  categoryName: string;
  status: string;
  purityDemoValue: string;
  identityMethod: string;
  issuedDate: string;
  summary: string;
}

export async function generateWatermarkedSamplePdf(
  doc: SampleDocRecord
): Promise<Uint8Array> {
  const pdf = await PDFDocument.create();
  pdf.setTitle(`${doc.batchCode} — Sample Demo Summary (${siteConfig.name})`);
  pdf.setAuthor(siteConfig.name);
  pdf.setSubject("Watermarked fictional demonstration document");

  const page = pdf.addPage([595.28, 841.89]); // A4 portrait
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const mono = await pdf.embedFont(StandardFonts.Courier);

  const { width, height } = page.getSize();

  // Header band (rich indigo)
  page.drawRectangle({
    x: 0,
    y: height - 108,
    width,
    height: 108,
    color: rgb(0.118, 0.106, 0.294),
  });

  page.drawText(siteConfig.wordmark, {
    x: 44,
    y: height - 48,
    size: 20,
    font: bold,
    color: rgb(0.98, 0.97, 0.95),
  });

  page.drawText("SAMPLE BATCH SUMMARY  ·  FICTIONAL DEMONSTRATION RECORD", {
    x: 44,
    y: height - 72,
    size: 9,
    font: bold,
    color: rgb(0.86, 0.83, 0.98),
  });

  page.drawText(`Document Ref: ${doc.batchCode}`, {
    x: 44,
    y: height - 92,
    size: 10,
    font: mono,
    color: rgb(0.82, 0.8, 0.77),
  });

  // Notice callout
  page.drawRectangle({
    x: 44,
    y: height - 180,
    width: width - 88,
    height: 52,
    color: rgb(0.97, 0.95, 0.9),
    borderColor: rgb(0.75, 0.45, 0.1),
    borderWidth: 1,
  });
  page.drawText("DEMO INTEGRITY NOTICE", {
    x: 56,
    y: height - 148,
    size: 9,
    font: bold,
    color: rgb(0.55, 0.28, 0.04),
  });
  page.drawText(
    "This PDF is auto-generated from synthetic demo rows. It is NOT a real certificate of analysis,",
    { x: 56, y: height - 162, size: 8.5, font: regular, color: rgb(0.25, 0.22, 0.18) }
  );
  page.drawText(
    "contains no real laboratory findings, and must not be used for compliance or human use.",
    { x: 56, y: height - 173, size: 8.5, font: regular, color: rgb(0.25, 0.22, 0.18) }
  );

  // Key-value table
  const rows: [string, string][] = [
    ["Storefront", siteConfig.legalLabel],
    ["Product", doc.productName],
    ["Catalogue Code", doc.shortCode],
    ["Category", doc.categoryName],
    ["Batch Identifier", doc.batchCode],
    ["Record Status", doc.status.toUpperCase()],
    ["Sample Field (Demo)", doc.purityDemoValue],
    ["Method Placeholder", doc.identityMethod],
    ["Sample Issue Date", doc.issuedDate],
  ];

  let y = height - 220;
  for (const [label, value] of rows) {
    page.drawLine({
      start: { x: 44, y: y - 10 },
      end: { x: width - 44, y: y - 10 },
      thickness: 0.6,
      color: rgb(0.84, 0.82, 0.78),
    });
    page.drawText(label, {
      x: 44,
      y,
      size: 10,
      font: bold,
      color: rgb(0.22, 0.24, 0.28),
    });
    page.drawText(value, {
      x: 220,
      y,
      size: 10,
      font: label === "Batch Identifier" || label === "Catalogue Code" ? mono : regular,
      color: rgb(0.08, 0.09, 0.12),
    });
    y -= 28;
  }

  // Summary paragraph
  y -= 18;
  page.drawText("Notes", {
    x: 44,
    y,
    size: 11,
    font: bold,
    color: rgb(0.08, 0.09, 0.12),
  });
  y -= 18;
  page.drawText(doc.summary || "Fictional demonstration summary record.", {
    x: 44,
    y,
    size: 10,
    font: regular,
    color: rgb(0.24, 0.25, 0.29),
    maxWidth: width - 88,
    lineHeight: 15,
  });

  // Placeholder chromatogram-style graphic (clearly labelled synthetic diagram)
  const chartTop = 270;
  page.drawRectangle({
    x: 44,
    y: 120,
    width: width - 88,
    height: chartTop - 120,
    color: rgb(0.96, 0.96, 0.95),
    borderColor: rgb(0.8, 0.78, 0.75),
    borderWidth: 0.75,
  });
  page.drawText("ILLUSTRATIVE LAYOUT PREVIEW ONLY — NO MEASURED DATA", {
    x: 56,
    y: chartTop - 22,
    size: 8,
    font: bold,
    color: rgb(0.42, 0.44, 0.48),
  });
  // Simple baseline + schematic peak (clearly decorative)
  page.drawLine({
    start: { x: 64, y: 155 },
    end: { x: width - 64, y: 155 },
    thickness: 1,
    color: rgb(0.15, 0.2, 0.28),
  });
  page.drawLine({
    start: { x: 64, y: 155 },
    end: { x: 260, y: 155 },
    thickness: 1.5,
    color: rgb(0.05, 0.57, 0.7),
  });
  page.drawLine({
    start: { x: 260, y: 155 },
    end: { x: 295, y: 232 },
    thickness: 1.5,
    color: rgb(0.05, 0.57, 0.7),
  });
  page.drawLine({
    start: { x: 295, y: 232 },
    end: { x: 330, y: 155 },
    thickness: 1.5,
    color: rgb(0.05, 0.57, 0.7),
  });
  page.drawLine({
    start: { x: 330, y: 155 },
    end: { x: width - 64, y: 155 },
    thickness: 1.5,
    color: rgb(0.05, 0.57, 0.7),
  });

  // Footer
  page.drawText(
    `${siteConfig.name} · Local demo file generated via pdf-lib · Not valid for clinical, commercial or regulatory use.`,
    {
      x: 44,
      y: 44,
      size: 8,
      font: regular,
      color: rgb(0.45, 0.45, 0.48),
    }
  );

  // Diagonal watermark stamped across the whole page
  const watermarkText = "SAMPLE · FICTIONAL DEMO DATA";
  for (const offsetY of [200, 420, 640]) {
    page.drawText(watermarkText, {
      x: 78,
      y: offsetY,
      size: 32,
      font: bold,
      color: rgb(0.75, 0.15, 0.15),
      opacity: 0.16,
      rotate: degrees(28),
    });
  }

  return pdf.save();
}
