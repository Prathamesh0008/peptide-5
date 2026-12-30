import Image from "next/image";
import Link from "next/link";
import { Accordion } from "@/components/ui/Accordion";
import { deliverySteps, faqGroups } from "@/content/site-content";
import { BatchLookupSection } from "@/features/documents/BatchLookupSection";
import { PackPriceComparison } from "@/features/tools/PackPriceComparison";
import { formatInr } from "@/lib/money";
import { getAllBatchDocuments, getCategories, getProducts } from "@/server/queries";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const products = getProducts();
  const categories = getCategories();
  const documents = getAllBatchDocuments();
  const inStock = products.filter((p) => p.inStock).slice(0, 6);

  return (
    <div>
      {/* First screen: original specimen illustration + editorial intro + prominent batch lookup */}
      <section className="border-b border-rule bg-paper py-10 sm:py-12">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-start gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:px-8">
          <div className="lg:col-span-7 space-y-6">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-ink-muted">
                Analytical Standards · India · INR Ledger
              </p>
              <h1 className="mt-2 font-serif text-4xl font-medium leading-[1.05] text-indigo sm:text-5xl">
                Verify a batch record, then compare pack pricing.
              </h1>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
                Search fictional lot IDs to expand watermarked sample PDF previews, inspect live demo stock in tabular INR numerals and check volume-tier breaks before checkout.
              </p>
            </div>
            <BatchLookupSection documents={documents} compact />
          </div>

          <div className="lg:col-span-5">
            <figure className="border border-indigo bg-white p-3">
              <div className="relative aspect-square max-h-[380px] w-full overflow-hidden bg-lilac/40">
                <Image
                  src="/images/nila-specimen.webp"
                  alt="Nila Assay analytical packaging specimen illustration"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 440px"
                  className="object-cover"
                />
              </div>
              <figcaption className="mt-2.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-ink-muted">
                <span>Specimen NLA-26 · Demo Art</span>
                <Link href="/certificates" className="text-indigo underline underline-offset-4">All certificates</Link>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      {/* Research-area directory with 2-letter periodic-style badges */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-rule pb-4">
          <h2 className="font-serif text-3xl text-indigo">Research-area directory</h2>
          <Link href="/collections" className="font-mono text-xs uppercase tracking-wider text-indigo underline underline-offset-4">
            Browse directory
          </Link>
        </div>
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {categories.map((cat) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className="group border border-rule bg-white p-5 transition-colors hover:border-indigo"
            >
              <div className="flex items-start justify-between">
                <span className="flex h-12 w-12 items-center justify-center bg-indigo font-serif text-2xl text-paper">
                  {cat.code}
                </span>
                <span className="font-mono text-[11px] text-ink-muted tabular-nums">
                  {cat.productCount} SKUs
                </span>
              </div>
              <h3 className="mt-4 font-serif text-2xl text-indigo group-hover:underline underline-offset-4">
                {cat.name}
              </h3>
              <p className="mt-1.5 text-xs text-ink-muted leading-relaxed">{cat.description}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Available stock ledger */}
      <section className="border-y border-rule bg-lilac/35 py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 className="font-serif text-3xl text-indigo">Available stock ledger</h2>
            <Link href="/shop?inStock=true" className="font-mono text-xs uppercase tracking-wider text-indigo underline underline-offset-4">
              Full catalogue →
            </Link>
          </div>
          <div className="mt-6 overflow-x-auto border border-indigo bg-white">
            <table className="min-w-full divide-y divide-rule text-left text-xs sm:text-sm">
              <thead className="bg-paper font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
                <tr>
                  <th className="px-3 py-3 sm:px-4">Code</th>
                  <th className="px-3 py-3 sm:px-4">Standard</th>
                  <th className="hidden px-4 py-3 sm:table-cell">Active Lot</th>
                  <th className="px-3 py-3 text-right sm:px-4">Stock</th>
                  <th className="px-3 py-3 text-right sm:px-4">Price</th>
                  <th className="px-3 py-3 text-right sm:px-4">Open</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {inStock.map((p) => (
                  <tr key={p.id} className="hover:bg-lilac/25">
                    <td className="whitespace-nowrap px-3 py-3 font-mono text-[11px] font-bold text-indigo sm:px-4 sm:text-xs">{p.shortCode}</td>
                    <td className="px-3 py-3 font-serif text-base text-indigo sm:px-4 sm:text-lg">{p.name}</td>
                    <td className="hidden px-4 py-3 font-mono text-xs text-ink-muted sm:table-cell">{p.batchCode || "—"}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs tabular-nums sm:px-4">{p.totalStock}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right font-mono text-xs font-semibold tabular-nums text-indigo sm:px-4">{formatInr(p.minPricePaise)}</td>
                    <td className="whitespace-nowrap px-3 py-3 text-right sm:px-4">
                      <Link href={`/products/${p.slug}`} className="font-mono text-[11px] uppercase underline text-indigo">View</Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Pack-price comparison (volume tiers) */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">Tabular INR Calculator</p>
            <h2 className="mt-1 font-serif text-3xl text-indigo">Pack-price & volume-tier comparison</h2>
          </div>
          <Link href="/tools/pack-calculator" className="font-mono text-xs uppercase underline text-indigo">Open full tool →</Link>
        </div>
        <PackPriceComparison products={products} />
      </section>

      {/* Delivery steps + Wholesale + FAQ */}
      <section className="border-t border-rule bg-paper py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3 border-b border-rule pb-12">
            {deliverySteps.map((st) => (
              <div key={st.step} className="border-l-2 border-indigo pl-4">
                <p className="font-mono text-xs text-ink-muted">STEP {st.step}</p>
                <h3 className="mt-1 font-serif text-2xl text-indigo">{st.title}</h3>
                <p className="mt-1.5 text-sm text-ink-muted">{st.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-12 grid grid-cols-1 gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h2 className="mb-4 font-serif text-3xl text-indigo">Help & FAQs</h2>
              <Accordion items={faqGroups.flatMap((g) => g.items)} idPrefix="nl-home-faq" />
            </div>
            <div className="flex flex-col justify-between border border-indigo bg-indigo p-8 text-paper lg:col-span-5">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-lilac">20+ Packs</p>
                <h2 className="mt-2 font-serif text-3xl">Wholesale enquiry desk</h2>
                <p className="mt-3 text-sm leading-relaxed text-paper/80">
                  Planning bulk reference-standard evaluation quantities? Log a demo enquiry persisted directly in SQLite and visible inside /admin.
                </p>
              </div>
              <Link href="/wholesale" className="mt-6 inline-block w-fit bg-lilac px-5 py-2.5 font-mono text-xs font-semibold uppercase tracking-wider text-indigo hover:bg-white">
                Open wholesale form →
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
