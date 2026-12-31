"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useStore } from "@/components/providers/StoreProviders";
import { formatInr } from "@/lib/money";
import type { ProductRecord } from "@/server/queries";

export function ProductCard({ product }: { product: ProductRecord }) {
  const { addItem } = useStore();
  const initial = product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];
  const [selectedId, setSelectedId] = useState(initial?.id ?? "");
  const active = product.variants.find((v) => v.id === selectedId) ?? initial;
  if (!active) return null;
  const oos = active.stockQty === 0;

  return (
    <article className="glass-card group flex h-full flex-col overflow-hidden rounded-xl transition-all hover:border-indigo-400/50">
      <Link href={`/products/${product.slug}`} className="relative aspect-square w-full overflow-hidden bg-paper">
        <Image src={`${product.imageUrl}?v=3`} unoptimized alt={product.name} fill sizes="320px" className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-[#0b1120] via-[#0b1120]/40 to-transparent" aria-hidden="true" />
        <span className="absolute right-4 top-4 rounded-md border border-indigo-400/30 bg-[#070b14]/85 px-2 py-1 font-mono text-xs font-medium tracking-wide text-indigo-soft backdrop-blur-md">
          {product.document?.status === "available" ? "PDF Sample" : "Pending"}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-indigo-muted">
            {product.shortCode} · {product.batchCode || "No lot"}
          </p>
          <h3 className="font-sans text-2xl font-semibold leading-snug tracking-tight text-indigo">
            <Link href={`/products/${product.slug}`} className="transition-colors hover:text-indigo-soft">{product.name}</Link>
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {product.variants.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={v.id === active.id}
              onClick={() => setSelectedId(v.id)}
              className={`rounded-md border px-2 py-1 font-mono text-xs whitespace-nowrap transition-colors ${
                v.id === active.id
                  ? "border-indigo-400/70 bg-indigo-brand/30 text-indigo font-semibold"
                  : v.stockQty === 0
                    ? "border-rule bg-transparent text-indigo-muted line-through opacity-55"
                    : "border-rule bg-white/[0.03] text-indigo-muted hover:border-indigo-soft/50 hover:text-indigo"
              }`}
            >
              {v.label.replace(/ pack$/i, "")}
            </button>
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between gap-2 border-t border-rule pt-4">
          <div>
            <span className="block font-sans text-2xl font-bold tabular-nums text-indigo">{formatInr(active.pricePaise)}</span>
            <span className={`inline-flex items-center gap-2 font-mono text-xs ${oos ? "text-amber-300" : "text-emerald-400"}`}>
              <span className={`h-2 w-2 rounded-full ${oos ? "bg-amber-400" : "bg-emerald-400"}`} aria-hidden="true" />
              {oos ? "Out of stock" : `${active.stockQty} in stock`}
            </span>
          </div>
          {oos ? (
            <Link href={`/products/${product.slug}`} className="rounded-md border border-rule px-4 py-2 font-mono text-xs uppercase text-indigo-soft transition-colors hover:border-indigo-soft">Notify</Link>
          ) : (
            <button
              type="button"
              onClick={() => addItem({
                variantId: active.id, productId: product.id, productSlug: product.slug,
                productName: product.name, variantLabel: active.label, sku: active.sku,
                imageUrl: product.imageUrl, unitPricePaise: active.pricePaise,
              }, 1, true)}
              className="rounded-md bg-indigo-brand px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-soft hover:text-paper"
            >
              Add to cart
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
