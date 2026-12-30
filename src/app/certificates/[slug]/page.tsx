import Link from "next/link";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getProductBySlug } from "@/server/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const p = getProductBySlug(slug);
  return { title: p ? `${p.shortCode} Certificate` : "Certificate" };
}

export default async function CertificateDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const product = getProductBySlug(slug);
  if (!product) notFound();
  const doc = product.document;

  return (
    <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Certificates", href: "/certificates" }, { label: product.shortCode }]} />
      <div className="border-2 border-indigo bg-white p-6 sm:p-10">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-6">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">Synthetic Demo Record</p>
            <h1 className="mt-1 font-serif text-4xl text-indigo">{product.name}</h1>
            <p className="mt-1 font-mono text-sm font-semibold text-indigo">
              Batch: {doc?.batchCode || "Unavailable"}
            </p>
          </div>
          <span className="border border-indigo bg-lilac px-3 py-1 font-mono text-xs font-semibold uppercase">
            {doc?.status ?? "missing"}
          </span>
        </div>

        <dl className="mt-6 grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div className="border border-rule bg-paper p-4">
            <dt className="font-mono text-[10px] uppercase text-ink-muted">Sample Field (Demo)</dt>
            <dd className="mt-1 font-serif text-3xl font-semibold text-indigo">{doc?.purityDemoValue || "Not attached"}</dd>
          </div>
          <div className="border border-rule bg-paper p-4">
            <dt className="font-mono text-[10px] uppercase text-ink-muted">Method Note</dt>
            <dd className="mt-1 text-base font-medium text-indigo">{doc?.identityMethod || "Unavailable"}</dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-wrap gap-3">
          {doc?.status === "available" ? (
            <a href={`/api/documents/${doc.id}/pdf`} className="inline-flex items-center gap-2 bg-indigo px-5 py-2.5 font-mono text-xs font-semibold uppercase text-paper">
              <Download className="h-4 w-4" /> Download Watermarked PDF
            </a>
          ) : (
            <Link href="/certificates#request" className="bg-amber-900 px-5 py-2.5 font-mono text-xs font-semibold uppercase text-white">
              Request missing record
            </Link>
          )}
          <Link href={`/products/${product.slug}`} className="border border-indigo px-5 py-2.5 font-mono text-xs font-semibold uppercase text-indigo">
            Return to {product.shortCode} variants
          </Link>
        </div>
      </div>
    </section>
  );
}
