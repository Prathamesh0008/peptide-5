import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CatalogueBrowser } from "@/features/catalogue/CatalogueBrowser";
import { getCategories, getProducts } from "@/server/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Search Catalogue",
  robots: { index: false, follow: false },
};

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const category = typeof sp.category === "string" ? sp.category : "";
  const inStockOnly = sp.inStock === "true";

  const products = getProducts({
    search: q,
    categorySlug: category || undefined,
    inStockOnly,
  });
  const categories = getCategories();

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Search" }]} />
      <h1 className="font-serif text-2xl font-semibold text-indigo">
        Search packs & lot codes
      </h1>
      <p className="mt-2 mb-8 text-base text-indigo-muted">
        Find fictional items by code (e.g. KV-101), name, category or batch identifier.
      </p>
      <Suspense fallback={<p className="text-base text-indigo-muted">Loading…</p>}>
        <CatalogueBrowser
          products={products}
          categories={categories}
          basePath="/search"
        />
      </Suspense>
    </section>
  );
}
