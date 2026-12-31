import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Accordion } from "@/components/ui/Accordion";
import { faqGroups } from "@/content/site-content";
import { ProductCard } from "@/features/catalogue/ProductCard";
import { BatchLookupSection } from "@/features/documents/BatchLookupSection";
import { PackPriceComparison } from "@/features/tools/PackPriceComparison";
import { formatInr } from "@/lib/money";
import { getAllBatchDocuments, getCategories, getProducts } from "@/server/queries";

export const dynamic = "force-dynamic";

const CAT_ACCENTS = [
  "border-t-blue-500 bg-blue-500/10 text-blue-300",
  "border-t-emerald-500 bg-emerald-500/10 text-emerald-300",
  "border-t-amber-500 bg-amber-500/10 text-amber-300",
  "border-t-violet-500 bg-violet-500/10 text-violet-300",
];

const METRICS = [
  { value: "10", label: "Batch records available" },
  { value: "14", label: "Reference standards" },
  { value: "−20%", label: "Max 10-pack volume tier" },
  { value: "INR", label: "Transparent GST pricing" },
];

export default function HomePage() {
  const products = getProducts();
  const categories = getCategories();
  const documents = getAllBatchDocuments();
  const popular = products.slice(0, 8);
  const heroKit = products.find((p) => p.slug === "nl-301-tri-pack-kit") ?? products[0]!;

  return (
    <div>
      {/* Midnight-navy royal-indigo hero with oversized watermark behind centered 3D vial render matching indigopeptides.in */}
      <section className="relative overflow-hidden border-b border-rule bg-paper py-16 lg:py-24">
        <div className="ambient-indigo pointer-events-none absolute left-1/2 top-1/2 h-[36rem] w-[36rem] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-75" aria-hidden="true" />
        {/* Oversized subtle watermark wordmark behind vial */}
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-8 select-none text-center font-sans text-5xl font-bold uppercase tracking-[0.28em] text-white/[0.1]"
        >
          NILA ASSAY
        </p>

        <div className="relative mx-auto flex max-w-4xl flex-col items-center gap-8 px-4 text-center sm:px-6">
          <div className="glass-surface relative aspect-square w-64 overflow-hidden rounded-2xl p-2 sm:w-80">
            <div className="relative h-full w-full overflow-hidden rounded-xl">
              <Image
                src="/images/nila-specimen.webp?v=3"
                unoptimized
                alt="Centered analytical glass vial with royal indigo ambient studio lighting"
                fill
                priority
                sizes="320px"
                className="object-cover"
              />
            </div>
          </div>

          <div className="space-y-4">
            <span className="glass-pill inline-flex rounded-full px-4 py-2 font-mono text-xs uppercase tracking-widest text-indigo-soft">
              Analytical Reference Ledger · India · INR
            </span>
            <h1 className="font-sans text-5xl font-bold tracking-tight text-indigo">
              Analytical standards backed by traceable sample records.
            </h1>
            <p className="mx-auto max-w-2xl text-base text-ink-muted">
              Search batch IDs to inspect downloadable sample certificates, compare 1 / 3 / 5 / 10 pack pricing in clear INR totals, and configure orders with confidence.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/shop" className="inline-flex items-center gap-2 rounded-full bg-indigo px-8 py-4 text-base font-semibold text-paper hover:bg-indigo-soft">
              <span>Shop all standards</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link href="/certificates" className="glass-pill inline-flex items-center rounded-full px-8 py-4 text-base font-semibold text-indigo hover:border-indigo-soft">
              Verify a batch
            </Link>
          </div>
        </div>
      </section>

      {/* 2x2 border-divided glass metrics grid matching indigopeptides.in */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="glass-surface grid grid-cols-1 divide-y divide-rule overflow-hidden rounded-3xl sm:grid-cols-2 sm:divide-x sm:divide-y">
          {METRICS.map((m) => (
            <div key={m.label} className="space-y-2 p-8">
              <p className="font-sans text-5xl font-bold text-indigo tabular-nums">{m.value}</p>
              <p className="text-base text-ink-muted">{m.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 2-column "Shop by research area" category tiles with periodic-table symbol badges & per-category accents */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-sans text-2xl font-bold text-indigo">Shop by research area</h2>
          <Link href="/collections" className="text-base font-semibold text-indigo-soft underline underline-offset-4">
            Browse directory
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          {categories.map((cat, idx) => {
            const accent = CAT_ACCENTS[idx % CAT_ACCENTS.length]!;
            const badgeColors = accent.split(" ").slice(1).join(" ");
            const topBorder = accent.split(" ")[0]!;
            return (
              <Link
                key={cat.id}
                href={`/collections/${cat.slug}`}
                className={`glass-card flex items-start gap-6 rounded-2xl border-t-4 ${topBorder} p-8 transition-all hover:border-indigo-soft`}
              >
                <span className={`flex h-16 w-16 shrink-0 items-center justify-center rounded-xl font-sans text-2xl font-bold ${badgeColors}`}>
                  {cat.code}
                </span>
                <div className="space-y-2">
                  <div className="flex flex-wrap items-center gap-4">
                    <h3 className="font-sans text-2xl font-bold text-indigo">{cat.name}</h3>
                    <span className="font-mono text-xs text-ink-muted tabular-nums">{cat.productCount} SKUs</span>
                  </div>
                  <p className="text-base text-ink-muted">{cat.description}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Full-width horizontal "In stock now" featured banner card */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="glass-surface relative grid grid-cols-1 items-center gap-8 overflow-hidden rounded-3xl lg:grid-cols-12">
          <div className="space-y-4 p-8 lg:col-span-6 lg:p-12">
            <span className="glass-pill inline-flex rounded-full px-4 py-2 font-mono text-xs uppercase tracking-widest text-indigo-soft">
              In stock now · Featured Kit
            </span>
            <h2 className="font-sans text-5xl font-bold text-indigo">{heroKit.name}</h2>
            <p className="text-base text-ink-muted">{heroKit.shortDescription}</p>
            <p className="font-sans text-2xl font-bold tabular-nums text-indigo">
              From {formatInr(heroKit.minPricePaise)}
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <Link href={`/products/${heroKit.slug}`} className="rounded-full bg-indigo px-8 py-4 text-base font-semibold text-paper hover:bg-indigo-soft">
                Configure kit
              </Link>
              <Link href="/tools/pack-calculator" className="glass-pill rounded-full px-6 py-4 text-base font-semibold text-indigo">
                Compare tiers
              </Link>
            </div>
          </div>
          <div className="relative aspect-[16/9] w-full lg:col-span-6 lg:aspect-auto lg:h-full lg:min-h-[384px]">
            <Image
              src="/images/nila-kit-banner.webp?v=3"
              unoptimized
              alt="Matte indigo laboratory kit box beside two sealed glass vials"
              fill
              sizes="(max-width: 1024px) 100vw, 50vw"
              className="object-cover"
            />
          </div>
        </div>
      </section>

      {/* Live Batch Lookup & Pack-Price Comparison */}
      <section className="mx-auto max-w-7xl space-y-12 px-4 pb-16 sm:px-6 lg:px-8">
        <div className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-indigo-soft">Certificates & Lookup</p>
          <h2 className="font-sans text-2xl font-bold text-indigo">Inspect a batch record inline</h2>
          <BatchLookupSection documents={documents} compact />
        </div>

        <div className="space-y-4">
          <p className="font-mono text-xs uppercase tracking-widest text-indigo-soft">Pack-Price Comparison</p>
          <h2 className="font-sans text-2xl font-bold text-indigo">Unit rates across 1 / 3 / 5 / 10 pack tiers</h2>
          <PackPriceComparison products={products} />
        </div>
      </section>

      {/* 4-column Popular Standards glass grid */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <h2 className="font-sans text-2xl font-bold text-indigo">Popular standards</h2>
          <Link href="/shop" className="text-base font-semibold text-indigo-soft underline underline-offset-4">
            View all 14 →
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {popular.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Expandable FAQs */}
      <section className="mx-auto max-w-4xl px-4 pb-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 text-center font-sans text-2xl font-bold text-indigo">Frequently asked questions</h2>
        <div className="glass-surface rounded-3xl p-8">
          <Accordion items={faqGroups.flatMap((g) => g.items)} idPrefix="nl-home-faq" />
        </div>
      </section>
    </div>
  );
}
