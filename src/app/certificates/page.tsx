import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { BatchLookupSection } from "@/features/documents/BatchLookupSection";
import { LabResultsClient } from "@/features/documents/LabResultsClient";
import { getAllBatchDocuments } from "@/server/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Certificates & Batch Lookup" };

export default function CertificatesPage() {
  const docs = getAllBatchDocuments();
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8 space-y-12">
      <div>
        <Breadcrumbs items={[{ label: "Certificates" }]} />
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">Watermarked Sample PDFs</p>
        <h1 className="mt-2 font-serif text-4xl text-indigo sm:text-5xl">Batch certificates directory</h1>
        <p className="mt-2 mb-8 max-w-2xl text-sm text-ink-muted">
          Search by product code or lot ID to expand an accessible preview and download the watermarked sample PDF.
        </p>
        <BatchLookupSection documents={docs} />
      </div>
      <LabResultsClient documents={docs} />
    </section>
  );
}
