import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CatalogueBrowser } from "@/features/catalogue/CatalogueBrowser";
import { getCategories, getProducts } from "@/server/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Shop Catalogue",
  description: "Browse fictional Nila Assay research-peptide reference packs in INR.",
};

export default async function ShopPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const category = typeof sp.category === "string" ? sp.category : "";
  const inStockOnly = sp.inStock === "true";
  const sortParam = typeof sp.sort === "string" ? sp.sort : "featured";
  const sort =
    sortParam === "price_asc" ||
    sortParam === "price_desc" ||
    sortParam === "name_asc"
      ? sortParam
      : "featured";

  const products = getProducts({
    search: q,
    categorySlug: category || undefined,
    inStockOnly,
    sort,
  });
  const categories = getCategories();

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Shop" }]} />
      <div className="mb-8 max-w-2xl">
        <p className="font-mono text-xs uppercase tracking-[0.2em] text-indigo">
          Demo Catalogue · INR
        </p>
        <h1 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-indigo sm:text-5xl">
          All reference packs
        </h1>
        <p className="mt-2 text-base text-indigo-muted">
          Filter by collection, stock status or search by SKU and lot code. Switch pack sizes directly on each card.
        </p>
      </div>
      <Suspense fallback={<p className="text-base text-indigo-muted">Loading catalogue…</p>}>
        <CatalogueBrowser products={products} categories={categories} />
      </Suspense>
    </section>
  );
}
