import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { ProductCard } from "@/features/catalogue/ProductCard";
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

/* Exact indigopeptides.in/collections/[slug] layout */
export default async function CollectionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const categories = getCategories();
  const cat = categories.find((c) => c.slug === slug);
  if (!cat) notFound();

  const products = getProducts({ categorySlug: slug });

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Collections", href: "/collections" },
          { label: cat.name },
        ]}
      />
      <div className="mb-12 max-w-2xl space-y-4">
        <h1 className="font-sans text-5xl font-bold tracking-tight text-white">
          {cat.name}
        </h1>
        <p className="text-base text-indigo-muted">{cat.description}</p>
      </div>

      <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>
    </section>
  );
}
