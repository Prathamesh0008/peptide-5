import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { GroupedCatalogue } from "@/features/catalogue/GroupedCatalogue";
import { getCategories, getProducts } from "@/server/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "All Research Standards",
  description: "Browse Nila Assay reference standards grouped by category in INR.",
};

export default function ShopPage() {
  const products = getProducts();
  const categories = getCategories();

  return (
    <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "All standards" }]} />
      <div className="mb-8 max-w-2xl space-y-2">
        <h1 className="font-sans text-5xl font-bold tracking-tight text-white">
          All research standards
        </h1>
        <p className="text-base text-indigo-muted">
          {products.length} standards in {categories.length} research areas. Prices include GST; every active batch links directly to its sample certificate.
        </p>
      </div>
      <GroupedCatalogue products={products} categories={categories} />
    </section>
  );
}
