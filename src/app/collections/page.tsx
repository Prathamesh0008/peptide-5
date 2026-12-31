import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight } from "lucide-react";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { getCategories } from "@/server/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Collections",
};

export default function CollectionsPage() {
  const categories = getCategories();
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Collections" }]} />
      <h1 className="font-serif text-2xl font-semibold tracking-tight text-indigo sm:text-5xl">
        Catalogue collections
      </h1>
      <p className="mt-2 max-w-xl text-base text-indigo-muted">
        Explore the four fictional demo groups seeded inside this storefront&apos;s SQLite database.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/collections/${c.slug}`}
            className="group flex flex-col justify-between border border-rule bg-lilac p-6 transition-colors hover:border-indigo sm:p-8"
          >
            <div>
              <div className="flex items-center justify-between font-mono text-xs">
                <span className="font-semibold text-indigo">{c.code}</span>
                <span className="text-indigo-muted tabular-nums">{c.productCount} pack(s)</span>
              </div>
              <h2 className="mt-4 font-serif text-2xl font-semibold text-indigo group-hover:text-indigo">
                {c.name}
              </h2>
              <p className="mt-2 text-base leading-relaxed text-indigo-muted">
                {c.description}
              </p>
            </div>
            <span className="mt-6 inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-indigo">
              Open collection
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
