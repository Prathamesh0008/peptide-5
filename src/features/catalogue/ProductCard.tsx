"use client";

import Image from "next/image";
import Link from "next/link";
import { formatInr } from "@/lib/money";
import type { ProductRecord } from "@/server/queries";

/* Exact minimal indigopeptides.in product card: square vial image + white top-left badge, bold title, pack range, price left & status/Notify right */
export function ProductCard({ product }: { product: ProductRecord }) {
  const active = product.variants.find((v) => v.stockQty > 0) ?? product.variants[0];
  if (!active) return null;

  const inStock = product.inStock;
  const packSummary = product.variants
    .map((v) => v.label.replace(/ pack$/i, ""))
    .join(" · ");
  const badge =
    product.document?.status === "available"
      ? "PDF Sample"
      : product.document?.status === "archived"
        ? "Archived"
        : "Pending";

  return (
    <Link
      href={`/products/${product.slug}`}
      className="group flex flex-col gap-4 transition-transform duration-300"
    >
      <div className="glass-card relative aspect-square w-full overflow-hidden rounded-xl">
        <Image
          src={`${product.imageUrl}?v=3`}
          unoptimized
          alt={product.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <span className="absolute left-4 top-4 rounded-full bg-white px-2 py-1 font-mono text-xs font-bold text-paper shadow-md">
          {badge}
        </span>
      </div>

      <div className="space-y-1">
        <h3 className="font-sans text-base font-bold text-white transition-colors group-hover:text-indigo-soft">
          {product.name}
        </h3>
        <p className="font-mono text-xs text-indigo-muted">{packSummary}</p>
        <div className="flex items-center justify-between gap-2 pt-1">
          <span className="font-sans text-xs font-semibold tabular-nums text-white">
            {formatInr(active.pricePaise)}{" "}
            <span className="font-normal text-indigo-muted">· {active.label.replace(/ pack$/i, "")}</span>
          </span>
          {inStock ? (
            <span className="inline-flex items-center gap-2 font-mono text-xs text-indigo-muted">
              <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden="true" />
              In stock
            </span>
          ) : (
            <span className="font-mono text-xs text-indigo-muted underline underline-offset-4">
              Notify me
            </span>
          )}
        </div>
      </div>
    </Link>
  );
}
