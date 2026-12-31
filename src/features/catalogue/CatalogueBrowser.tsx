"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { CategoryRecord, ProductRecord } from "@/server/queries";
import { ProductCard } from "./ProductCard";

const PAGE_SIZE = 9;

export function CatalogueBrowser({
  products,
  categories,
  initialCategory = "",
  basePath = "/shop",
}: {
  products: ProductRecord[];
  categories: CategoryRecord[];
  initialCategory?: string;
  basePath?: string;
}) {
  const router = useRouter();
  const params = useSearchParams();
  const [searchDraft, setSearchDraft] = useState(params.get("q") ?? "");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);

  const activeCategory = initialCategory || params.get("category") || "";
  const activeQuery = (params.get("q") ?? "").trim();
  const inStockOnly = params.get("inStock") === "true";
  const sort = params.get("sort") ?? "featured";

  function updateQuery(next: Record<string, string | null>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (!v) sp.delete(k);
      else sp.set(k, v);
    }
    const qs = sp.toString();
    router.push(qs ? `${basePath}?${qs}` : basePath, { scroll: false });
    setVisibleCount(PAGE_SIZE);
  }

  function clearFilters() {
    setSearchDraft("");
    router.push(basePath, { scroll: false });
    setVisibleCount(PAGE_SIZE);
  }

  const visible = products.slice(0, visibleCount);
  const hasFilters = Boolean(activeQuery || inStockOnly || sort !== "featured" || (!initialCategory && activeCategory));

  return (
    <div>
      <div className="mb-8 flex flex-col gap-4 border border-rule bg-lilac p-4 sm:p-6">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-12 md:items-center">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateQuery({ q: searchDraft.trim() || null });
            }}
            className="flex md:col-span-5"
          >
            <label htmlFor="catalogue-search" className="sr-only">
              Search packs, SKU or lot code
            </label>
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-indigo-muted"
                aria-hidden="true"
              />
              <input
                id="catalogue-search"
                type="search"
                value={searchDraft}
                onChange={(e) => setSearchDraft(e.target.value)}
                placeholder="Search code, pack name or lot…"
                className="w-full border border-rule bg-paper py-2 pl-9 pr-4 text-base text-indigo"
              />
            </div>
            <button
              type="submit"
              className="bg-indigo px-4 py-2 text-xs font-semibold uppercase tracking-[0.1em] text-paper hover:bg-indigo-soft"
            >
              Search
            </button>
          </form>

          {!initialCategory ? (
            <div className="md:col-span-3">
              <label htmlFor="cat-select" className="sr-only">
                Category
              </label>
              <select
                id="cat-select"
                value={activeCategory}
                onChange={(e) => updateQuery({ category: e.target.value || null })}
                className="w-full border border-rule bg-paper px-4 py-2 text-base text-indigo"
              >
                <option value="">All collections</option>
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>
                    {c.name} ({c.productCount})
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className={initialCategory ? "md:col-span-4" : "md:col-span-2"}>
            <label htmlFor="sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="sort-select"
              value={sort}
              onChange={(e) => updateQuery({ sort: e.target.value === "featured" ? null : e.target.value })}
              className="w-full border border-rule bg-paper px-4 py-2 text-base text-indigo"
            >
              <option value="featured">Featured order</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
              <option value="name_asc">Name: A to Z</option>
            </select>
          </div>

          <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-semibold text-indigo md:col-span-2 md:justify-end">
            <input
              type="checkbox"
              checked={inStockOnly}
              onChange={(e) =>
                updateQuery({ inStock: e.target.checked ? "true" : null })
              }
              className="h-4 w-4 accent-indigo"
            />
            <span>In stock only</span>
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-rule pt-4 text-xs text-indigo-muted">
          <span className="inline-flex items-center gap-2">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Showing <strong className="text-indigo tabular-nums">{visible.length}</strong> of{" "}
            <strong className="text-indigo tabular-nums">{products.length}</strong> fictional pack(s)
          </span>
          {hasFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 font-semibold text-indigo hover:text-indigo-soft"
            >
              <X className="h-3.5 w-3.5" />
              Clear filters
            </button>
          ) : null}
        </div>
      </div>

      {products.length === 0 ? (
        <div className="border border-rule bg-lilac p-12 text-center">
          <h2 className="font-serif text-2xl font-semibold text-indigo">
            No matching reference packs
          </h2>
          <p className="mt-2 text-base text-indigo-muted">
            Try clearing the search query or turning off the in-stock filter to inspect all 14 demo items.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-6 bg-indigo px-6 py-2 text-base font-semibold text-paper hover:bg-indigo-soft"
          >
            Reset catalogue filters
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>

          {visibleCount < products.length ? (
            <div className="mt-10 text-center">
              <button
                type="button"
                onClick={() => setVisibleCount((n) => n + PAGE_SIZE)}
                className="border border-indigo bg-transparent px-6 py-4 text-base font-semibold text-indigo transition-colors hover:bg-indigo hover:text-paper"
              >
                Load more packs ({products.length - visibleCount} remaining)
              </button>
            </div>
          ) : null}
        </>
      )}
    </div>
  );
}
