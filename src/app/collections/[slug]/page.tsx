import { notFound } from "next/navigation";
import { Suspense } from "react";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CatalogueBrowser } from "@/features/catalogue/CatalogueBrowser";
import { getCategories, getProducts } from "@/server/queries";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategories().find((c) => c.slug === slug);
  return { title: cat ? cat.name : "Collection" };
}

export default async function CollectionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { slug } = await params;
  const categories = getCategories();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) notFound();

  const sp = await searchParams;
  const q = typeof sp.q === "string" ? sp.q : "";
  const inStockOnly = sp.inStock === "true";
  const sortParam = typeof sp.sort === "string" ? sp.sort : "featured";
  const sort =
    sortParam === "price_asc" ||
    sortParam === "price_desc" ||
    sortParam === "name_asc"
      ? sortParam
      : "featured";

  const products = getProducts({
    categorySlug: slug,
    search: q,
    inStockOnly,
    sort,
  });

  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Collections", href: "/collections" },
          { label: cat.name },
        ]}
      />
      <p className="font-mono text-xs uppercase tracking-[0.18em] text-indigo">
        Collection {cat.code}
      </p>
      <h1 className="mt-2 font-serif text-2xl font-semibold tracking-tight text-indigo sm:text-5xl">
        {cat.name}
      </h1>
      <p className="mt-2 max-w-2xl text-base text-indigo-muted mb-8">
        {cat.description}
      </p>
      <Suspense fallback={<p className="text-base text-indigo-muted">Loading collection…</p>}>
        <CatalogueBrowser
          products={products}
          categories={categories}
          initialCategory={slug}
          basePath={`/collections/${slug}`}
        />
      </Suspense>
    </section>
  );
}
