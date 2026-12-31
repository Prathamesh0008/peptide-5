import type { Metadata } from "next";
import { Accordion } from "@/components/ui/Accordion";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { faqGroups } from "@/content/site-content";
import { CertificatesGrid } from "@/features/documents/CertificatesGrid";
import { LabResultsClient } from "@/features/documents/LabResultsClient";
import { getAllBatchDocuments } from "@/server/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Certificates of analysis" };

/* Exact indigopeptides.in/certificates layout */
export default function CertificatesPage() {
  const docs = getAllBatchDocuments();
  return (
    <div className="mx-auto max-w-7xl space-y-16 px-4 py-12 sm:px-6 lg:px-8">
      <div>
        <Breadcrumbs items={[{ label: "Certificates" }]} />
        <div className="mb-8 max-w-2xl space-y-2">
          <h1 className="font-sans text-5xl font-bold tracking-tight text-white">
            Certificates of analysis
          </h1>
          <p className="text-base text-indigo-muted">
            Every indexed standard lists its synthetic batch code, issued date, and watermarked sample PDF status honestly.
          </p>
        </div>
        <CertificatesGrid documents={docs} />
      </div>

      <section className="space-y-8 border-t border-rule pt-12">
        <h2 className="font-sans text-2xl font-bold text-white">Request a missing sample copy</h2>
        <LabResultsClient documents={docs} />
      </section>

      <section className="max-w-4xl space-y-8 border-t border-rule pt-12">
        <h2 className="font-sans text-2xl font-bold text-white">Certificate questions</h2>
        <Accordion items={faqGroups.flatMap((g) => g.items)} idPrefix="nl-coa-faq" />
      </section>
    </div>
  );
}
