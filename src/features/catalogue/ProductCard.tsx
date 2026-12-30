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
    <article className="flex h-full flex-col border border-rule bg-white hover:border-indigo transition-colors">
      <Link href={`/products/${product.slug}`} className="relative aspect-square w-full overflow-hidden border-b border-rule bg-paper">
        <Image src={product.imageUrl} alt={product.name} fill sizes="320px" className="object-cover" />
        <span className="absolute right-2.5 top-2.5 border border-indigo/30 bg-lilac px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-indigo">
          {product.document?.status === "available" ? "PDF Ready" : "Doc Pending"}
        </span>
      </Link>
      <div className="flex flex-1 flex-col p-4">
        <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-muted">
          {product.shortCode} · {product.batchCode || "No batch"}
        </p>
        <h3 className="mt-1 font-serif text-xl text-indigo">
          <Link href={`/products/${product.slug}`} className="hover:underline underline-offset-4">{product.name}</Link>
        </h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {product.variants.map((v) => (
            <button key={v.id} type="button" aria-pressed={v.id === active.id} onClick={() => setSelectedId(v.id)} className={`border px-2 py-0.5 font-mono text-[10px] ${v.id === active.id ? "border-indigo bg-indigo text-paper" : v.stockQty === 0 ? "border-rule text-ink-muted line-through" : "border-rule bg-paper text-indigo"}`}>
              {v.label}
            </button>
          ))}
        </div>
        <div className="mt-auto flex items-end justify-between border-t border-rule pt-3 mt-4">
          <div>
            <span className="block font-serif text-2xl font-semibold tabular-nums text-indigo">{formatInr(active.pricePaise)}</span>
            <span className="font-mono text-[10px] text-ink-muted">{oos ? "Out of stock" : `${active.stockQty} left`}</span>
          </div>
          {oos ? (
            <Link href={`/products/${product.slug}`} className="font-mono text-[11px] uppercase underline text-indigo">Notify</Link>
          ) : (
            <button type="button" onClick={() => addItem({ variantId: active.id, productId: product.id, productSlug: product.slug, productName: product.name, variantLabel: active.label, sku: active.sku, imageUrl: product.imageUrl, unitPricePaise: active.pricePaise }, 1, true)} className="bg-indigo px-3 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-wider text-paper hover:bg-indigo-soft">Add</button>
          )}
        </div>
      </div>
    </article>
  );
}
