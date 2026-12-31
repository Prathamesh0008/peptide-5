"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { CategoryRecord, ProductRecord } from "@/server/queries";
import { ProductCard } from "./ProductCard";

/* Exact indigopeptides.in/shop grouped-by-category directory */
export function GroupedCatalogue({
  products,
  categories,
}: {
  products: ProductRecord[];
  categories: CategoryRecord[];
}) {
  const [query, setQuery] = useState("");
  const [inStockOnly, setInStockOnly] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const stockOk = !inStockOnly || p.inStock;
      const qOk =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.shortCode.toLowerCase().includes(q) ||
        (p.batchCode ?? "").toLowerCase().includes(q) ||
        p.categoryName.toLowerCase().includes(q);
      return stockOk && qOk;
    });
  }, [products, query, inStockOnly]);

  const grouped = useMemo(
    () =>
      categories
        .map((cat) => ({
          cat,
          items: filtered.filter((p) => p.categorySlug === cat.slug),
        }))
        .filter((g) => g.items.length > 0),
    [categories, filtered]
  );

  return (
    <div className="space-y-12">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-6">
          <div className="glass-pill flex w-full max-w-md items-center gap-2 rounded-full px-4 py-2">
            <Search className="h-4 w-4 shrink-0 text-indigo-muted" aria-hidden="true" />
            <label htmlFor="nl-shop-search" className="sr-only">Search standards</label>
            <input
              id="nl-shop-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, code, lot…"
              className="min-w-0 flex-1 bg-transparent text-base text-white placeholder:text-indigo-muted focus:outline-none"
            />
          </div>

          <label className="flex cursor-pointer items-center gap-2 text-xs text-indigo-muted">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) => setInStockOnly(e.target.checked)}
              className="h-4 w-4 accent-indigo-brand"
            />
            <span>In stock only</span>
          </label>
        </div>

        <p className="font-mono text-xs text-indigo-muted tabular-nums">
          {filtered.length} {filtered.length === 1 ? "standard" : "standards"}
        </p>
      </div>

      {grouped.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center">
          <p className="font-sans text-2xl font-bold text-white">No standards match your filter</p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setInStockOnly(false);
            }}
            className="mt-4 rounded-full bg-white px-6 py-2 text-xs font-bold text-paper"
          >
            Reset filters
          </button>
        </div>
      ) : (
        grouped.map(({ cat, items }) => (
          <section key={cat.id} className="space-y-8 border-t border-rule pt-8">
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h2 className="font-sans text-2xl font-bold text-white">{cat.name}</h2>
              <Link
                href={`/collections/${cat.slug}`}
                className="text-xs font-semibold text-indigo-muted underline underline-offset-4 hover:text-white"
              >
                About {cat.name.toLowerCase()}
              </Link>
            </div>
            <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
              {items.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </section>
        ))
      )}
    </div>
  );
}
