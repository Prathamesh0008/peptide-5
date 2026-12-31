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
    <article className="glass-card group flex h-full flex-col overflow-hidden rounded-2xl transition-all hover:border-indigo-soft">
      <Link href={`/products/${product.slug}`} className="relative aspect-square w-full overflow-hidden bg-lilac">
        <Image src={product.imageUrl} alt={product.name} fill sizes="320px" className="object-cover transition-transform duration-300 group-hover:scale-[1.03]" />
        <span className="absolute right-4 top-4 rounded-full border border-indigo-400/35 bg-[#070b14]/90 px-4 py-2 font-mono text-xs font-semibold text-indigo-soft backdrop-blur-md">
          {product.document?.status === "available" ? "PDF Sample" : "Pending"}
        </span>
      </Link>
      <div className="flex flex-1 flex-col gap-4 p-6">
        <div className="space-y-2">
          <p className="font-mono text-xs uppercase tracking-widest text-ink-muted">
            {product.shortCode} · {product.batchCode || "No lot"}
          </p>
          <h3 className="font-sans text-2xl font-semibold text-indigo">
            <Link href={`/products/${product.slug}`} className="hover:text-indigo-soft">{product.name}</Link>
          </h3>
        </div>
        <div className="flex flex-wrap gap-2">
          {product.variants.map((v) => (
            <button
              key={v.id}
              type="button"
              aria-pressed={v.id === active.id}
              onClick={() => setSelectedId(v.id)}
              className={`rounded-full px-4 py-2 font-mono text-xs ${
                v.id === active.id
                  ? "bg-indigo text-paper font-semibold"
                  : v.stockQty === 0
                    ? "border border-rule text-ink-muted line-through"
                    : "glass-pill text-indigo"
              }`}
            >
              {v.label}
            </button>
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between border-t border-rule pt-4">
          <div>
            <span className="block font-sans text-2xl font-bold tabular-nums text-indigo">{formatInr(active.pricePaise)}</span>
            <span className={`inline-flex items-center gap-2 font-mono text-xs ${oos ? "text-amber-300" : "text-emerald-400"}`}>
              <span className={`h-2 w-2 rounded-full ${oos ? "bg-amber-400" : "bg-emerald-400"}`} aria-hidden="true" />
              {oos ? "Notify me" : `${active.stockQty} in stock`}
            </span>
          </div>
          {oos ? (
            <Link href={`/products/${product.slug}`} className="font-mono text-xs uppercase underline text-indigo-soft">Notify</Link>
          ) : (
            <button
              type="button"
              onClick={() => addItem({
                variantId: active.id, productId: product.id, productSlug: product.slug,
                productName: product.name, variantLabel: active.label, sku: active.sku,
                imageUrl: product.imageUrl, unitPricePaise: active.pricePaise,
              }, 1, true)}
              className="rounded-full bg-indigo px-6 py-2 text-xs font-semibold text-paper hover:bg-indigo-soft"
            >
              Add
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
