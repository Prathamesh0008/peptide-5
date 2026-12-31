import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { WholesaleForm } from "@/features/forms/WholesaleForm";

export const metadata: Metadata = { title: "Wholesale Enquiry" };

export default function WholesalePage() {
  return (
    <section className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Wholesale" }]} />
      <h1 className="font-serif text-5xl text-indigo">Wholesale enquiry (20+ packs)</h1>
      <p className="mt-2 mb-8 text-base text-ink-muted">
        Saved inside <code className="font-mono">data/nila-assay.sqlite</code> and logged to the local outbox preview folder.
      </p>
      <WholesaleForm />
    </section>
  );
}
