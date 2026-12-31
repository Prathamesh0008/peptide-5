import Image from "next/image";
import Link from "next/link";
import { Boxes, Clock, Diamond, FileText, ShieldCheck } from "lucide-react";
import { Accordion } from "@/components/ui/Accordion";
import { deliverySteps, faqGroups } from "@/content/site-content";
import { ProductCard } from "@/features/catalogue/ProductCard";
import { formatInr } from "@/lib/money";
import { getAllBatchDocuments, getCategories, getProducts } from "@/server/queries";

export const dynamic = "force-dynamic";

const TILE_CLASSES = [
  "tile-royal",
  "tile-crimson",
  "tile-copper",
  "tile-teal",
  "tile-orange",
  "tile-gold",
  "tile-rose",
  "tile-slate",
];

const BENEFITS = [
  {
    title: "Sample batch certificate",
    desc: "Watermarked PDF summary attached directly on every available lot and product page.",
  },
  {
    title: "GST-inclusive invoicing",
    desc: "Clear INR pricing with 18% GST sample breakdown calculated identically at cart and checkout.",
  },
  {
    title: "Free delivery ₹12,000+",
    desc: "Flat ₹199 preview shipping below threshold; automatic free dispatch on qualifying orders.",
  },
  {
    title: "Tamper-evident seal",
    desc: "Lot-tagged packaging modeled from SKU to batch record for unambiguous verification.",
  },
  {
    title: "Pack-price calculator",
    desc: "Compare 1, 3, 5, and 10 pack totals transparently — pack-cost comparison only.",
    href: "/tools/pack-calculator",
    cta: "Open calculator",
  },
  {
    title: "Up to 20% off in bulk",
    desc: "Automatic line discounts: 3+ (−5%), 5+ (−10%), and 10+ kit (−20%).",
    href: "/wholesale",
    cta: "Wholesale desk",
  },
  {
    title: "Lot-level lookup",
    desc: "Search any batch ID directly in the certificates directory to inspect its record.",
    href: "/certificates",
    cta: "Check certificates",
  },
];

export default function HomePage() {
  const products = getProducts();
  const categories = getCategories();
  const documents = getAllBatchDocuments();
  const availableDocs = documents.filter((d) => d.status === "available").length;
  const inStockHighlights = products.filter((p) => p.inStock).slice(0, 3);
  const popular = products.slice(0, 8);

  return (
    <div className="bg-paper text-white">
      {/* HERO matching indigopeptides.in: electric royal-blue spotlight, giant watermark wordmark, left H1/CTAs, right floating vial */}
      <section className="hero-indigo relative overflow-hidden border-b border-rule">
        <p
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-6 select-none text-center font-sans text-5xl font-bold uppercase tracking-[0.42em] text-white/[0.12] sm:top-8"
        >
          NILA ASSAY
        </p>

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-20 sm:px-6 lg:px-8 lg:pb-24 lg:pt-24">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="space-y-6 lg:col-span-6">
              <h1 className="font-sans text-5xl font-bold tracking-tight text-white">
                Reference standards in India. Sample certificate on every batch.
              </h1>
              <p className="max-w-lg text-base text-indigo-muted">
                Every available lot links straight to its watermarked sample PDF before checkout. Order before 3 pm IST for next-day dispatch simulation across India.
              </p>
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  href="/shop"
                  className="inline-flex h-12 items-center rounded-full bg-white px-8 text-xs font-bold text-paper transition-colors hover:bg-indigo-soft"
                >
                  Shop all standards
                </Link>
                <a
                  href="#in-stock"
                  className="glass-pill inline-flex h-12 items-center rounded-full px-6 text-xs font-semibold text-white transition-colors hover:border-white/50"
                >
                  See what&apos;s in stock
                </a>
              </div>
            </div>

            <div className="relative flex justify-center lg:col-span-6 lg:justify-end">
              <div className="ambient-indigo pointer-events-none absolute left-1/2 top-1/2 h-80 w-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-75" aria-hidden="true" />
              <div className="relative aspect-square w-72 overflow-hidden rounded-3xl sm:w-96">
                <Image
                  src="/images/nila-specimen.webp?v=3"
                  unoptimized
                  alt="Analytical borosilicate glass vial suspended in royal-blue ambient lighting"
                  fill
                  priority
                  sizes="384px"
                  className="object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      "radial-gradient(circle at 50% 48%, transparent 52%, rgba(3,8,22,0.72) 96%)",
                  }}
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4-column hairline-divided metrics strip matching indigopeptides.in */}
      <section className="border-b border-rule">
        <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 gap-8 lg:grid-cols-4">
            <div className="space-y-2">
              <FileText className="h-4 w-4 text-indigo-muted" aria-hidden="true" />
              <p className="font-sans text-2xl font-bold tabular-nums text-white">{availableDocs}</p>
              <p className="text-xs font-bold text-white">Sample PDFs ready</p>
              <p className="text-xs text-indigo-muted">Watermarked batch summary on each active record.</p>
            </div>
            <div className="space-y-2">
              <Boxes className="h-4 w-4 text-indigo-muted" aria-hidden="true" />
              <p className="font-sans text-2xl font-bold tabular-nums text-white">{products.length}</p>
              <p className="text-xs font-bold text-white">Catalogued SKUs</p>
              <p className="text-xs text-indigo-muted">Organized across four periodic-style research areas.</p>
            </div>
            <div className="space-y-2">
              <Clock className="h-4 w-4 text-indigo-muted" aria-hidden="true" />
              <p className="font-sans text-2xl font-bold tabular-nums text-white">3 pm</p>
              <p className="text-xs font-bold text-white">Daily dispatch cutoff</p>
              <p className="text-xs text-indigo-muted">IST countdown synced inside the top announcement bar.</p>
            </div>
            <div className="space-y-2">
              <ShieldCheck className="h-4 w-4 text-indigo-muted" aria-hidden="true" />
              <p className="font-sans text-2xl font-bold tabular-nums text-white">INR</p>
              <p className="text-xs font-bold text-white">GST-inclusive totals</p>
              <p className="text-xs text-indigo-muted">Consistent pack-tier arithmetic at cart and checkout.</p>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4 text-xs text-indigo-muted">
            <span>Preview analytical ledger. Batch-specific sample summaries. Lot-level traceability.</span>
            <Link href="/certificates" className="text-white underline underline-offset-4 hover:text-indigo-soft">
              How we check every batch
            </Link>
          </div>
        </div>
      </section>

      {/* Shop by research area: 2-column SOLID VIBRANT COLOR-BLOCKED TILES with periodic symbols matching indigopeptides.in */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 font-sans text-2xl font-bold text-white">Shop by research area</h2>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {categories.map((cat, idx) => (
            <Link
              key={cat.id}
              href={`/collections/${cat.slug}`}
              className={`${TILE_CLASSES[idx % TILE_CLASSES.length]} group relative flex min-h-32 flex-col justify-between overflow-hidden rounded-xl border border-white/15 p-6 text-white shadow-xl transition-transform duration-300 hover:-translate-y-1`}
            >
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/15 via-transparent to-black/25" aria-hidden="true" />
              <span
                aria-hidden="true"
                className="pointer-events-none absolute right-6 top-2 select-none font-sans text-5xl font-bold text-white/25 transition-transform duration-300 group-hover:scale-110"
              >
                {cat.code}
              </span>
              <div className="relative space-y-2 pr-16">
                <h3 className="font-sans text-base font-bold text-white">{cat.name}</h3>
                <p className="text-xs text-white/85">{cat.description}</p>
              </div>
              <p className="relative pt-4 font-mono text-xs text-white/75">
                {cat.productCount} {cat.productCount === 1 ? "standard" : "standards"} →
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* In stock now: 2-column horizontal dark navy glass cards matching indigopeptides.in */}
      <section id="in-stock" className="mx-auto max-w-7xl scroll-mt-24 px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-sans text-2xl font-bold text-white">In stock now</h2>
          <span className="text-xs text-indigo-muted">Ready to ship from preview stock</span>
        </div>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {inStockHighlights.map((p) => {
            const v = p.variants.find((x) => x.stockQty > 0) ?? p.variants[0]!;
            return (
              <Link
                key={p.id}
                href={`/products/${p.slug}`}
                className="glass-card group grid grid-cols-12 items-center gap-4 rounded-xl p-6 transition-all hover:border-indigo-soft/50"
              >
                <div className="col-span-7 space-y-2">
                  <p className="font-sans text-base font-bold text-white group-hover:text-indigo-soft">
                    {p.name}
                  </p>
                  <p className="text-xs text-indigo-muted">{p.categoryName}</p>
                  <p className="font-sans text-xs font-semibold tabular-nums text-white">
                    {formatInr(v.pricePaise)}{" "}
                    <span className="font-normal text-indigo-muted">· {v.label.replace(/ pack$/i, "")}</span>
                  </p>
                  <p className="inline-flex items-center gap-2 font-mono text-xs text-indigo-muted">
                    <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
                    In stock
                  </p>
                </div>
                <div className="relative col-span-5 aspect-square overflow-hidden rounded-lg bg-black">
                  <Image
                    src={`${p.imageUrl}?v=3`}
                    unoptimized
                    alt={p.name}
                    fill
                    sizes="180px"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.05]"
                  />
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular standards: 3-column minimal screenshot-exact cards matching indigopeptides.in */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-wrap items-baseline justify-between gap-4">
          <h2 className="font-sans text-2xl font-bold text-white">Popular standards</h2>
          <Link href="/shop" className="text-xs font-semibold text-indigo-soft underline underline-offset-4 hover:text-white">
            View all {products.length}
          </Link>
        </div>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {popular.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Every order comes with: 3-column hairline-top benefits grid matching indigopeptides.in */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 font-sans text-2xl font-bold text-white">Every order comes with</h2>
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
          {BENEFITS.map((b) => (
            <div key={b.title} className="space-y-2 border-t border-rule pt-6">
              <h3 className="font-sans text-base font-bold text-white">{b.title}</h3>
              <p className="text-xs leading-relaxed text-indigo-muted">{b.desc}</p>
              {b.href ? (
                <Link href={b.href} className="inline-block pt-2 text-xs font-semibold text-white underline underline-offset-4 hover:text-indigo-soft">
                  {b.cta}
                </Link>
              ) : null}
            </div>
          ))}
        </div>
      </section>

      {/* Circular Crest Emblem + Story Split Section matching indigopeptides.in */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
          <div className="flex justify-center lg:col-span-5">
            <div className="relative flex h-64 w-64 items-center justify-center rounded-full border-4 border-indigo-brand/60 bg-gradient-to-br from-indigo-brand/30 via-[#0a1438] to-paper shadow-[0_0_80px_rgba(26,60,255,0.38)]">
              <div className="flex h-48 w-48 items-center justify-center rounded-full border border-white/25 bg-indigo-brand/20 backdrop-blur-md">
                <div className="flex h-28 w-28 flex-col items-center justify-center rounded-full border border-white/40 bg-paper/90 text-center">
                  <Diamond className="h-6 w-6 text-indigo-soft" aria-hidden="true" />
                  <span className="mt-2 font-mono text-xs font-bold uppercase tracking-widest text-white">
                    NILA
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="space-y-6 lg:col-span-7">
            <h2 className="font-sans text-5xl font-bold text-white">
              Nila derives from the Sanskrit word for deep indigo.
            </h2>
            <p className="max-w-xl text-base leading-relaxed text-indigo-muted">
              Every pack in Nila Assay carries a traceable lot identifier paired with a watermarked sample record before checkout, presenting pricing and stock status without clutter or unverified claims.
            </p>
            <p className="max-w-xl text-base leading-relaxed text-indigo-muted">
              Compare pack tiers transparently, inspect downloadable summaries inline, and move smoothly from catalogue lookup to order tracking.
            </p>
            <Link href="/about" className="inline-block text-xs font-semibold text-white underline underline-offset-4 hover:text-indigo-soft">
              Read our story
            </Link>
          </div>
        </div>
      </section>

      {/* Order in three steps: hairline-top 3-column row matching indigopeptides.in */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 font-sans text-2xl font-bold text-white">Order in three steps</h2>
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          {deliverySteps.map((s) => (
            <div key={s.step} className="space-y-2 border-t border-rule pt-6">
              <p className="font-mono text-xs font-semibold text-indigo-muted">{s.step.replace(/^0/, "")}</p>
              <h3 className="font-sans text-base font-bold text-white">{s.title}</h3>
              <p className="text-xs leading-relaxed text-indigo-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Questions people ask first: full-width minimalist FAQ accordion matching indigopeptides.in */}
      <section className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="mb-8 font-sans text-2xl font-bold text-white">Questions people ask first</h2>
        <Accordion items={faqGroups.flatMap((g) => g.items)} idPrefix="nl-home-faq" />
      </section>
    </div>
  );
}
