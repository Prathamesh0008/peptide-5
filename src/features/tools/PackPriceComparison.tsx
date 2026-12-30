"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { siteConfig } from "@/config/site";
import { MOTION, gsap, useGSAP, usePrefersReducedMotion } from "@/lib/motion";
import { calculateOrderTotals, formatInr } from "@/lib/money";
import type { ProductRecord } from "@/server/queries";

export function PackPriceComparison({ products }: { products: ProductRecord[] }) {
  const [selectedProdId, setSelectedProdId] = useState(products[0]?.id ?? "");
  const product = products.find((p) => p.id === selectedProdId) ?? products[0];
  const [selectedVarId, setSelectedVarId] = useState(product?.variants[0]?.id ?? "");
  const variant =
    product?.variants.find((v) => v.id === selectedVarId) ?? product?.variants[0];

  const barsRef = useRef<HTMLDivElement | null>(null);
  const prefersReduced = usePrefersReducedMotion();

  const tiers = siteConfig.pricing.volumeTiers;
  const rows = variant
    ? tiers.map((tier) => {
        const calc = calculateOrderTotals(
          [
            {
              variantId: variant.id,
              productId: product!.id,
              sku: variant.sku,
              productName: product!.name,
              variantLabel: variant.label,
              unitPricePaise: variant.pricePaise,
              qty: tier.minQty,
            },
          ],
          { paymentMethod: "demo_online" }
        );
        const line = calc.lines[0]!;
        return {
          tier,
          qty: tier.minQty,
          unitEffective: line.effectiveUnitPricePaise,
          lineTotal: line.lineTotalPaise,
          savings: line.lineDiscountPaise,
          taxIncluded: calc.taxIncludedPaise,
          barPct: Math.max(40, Math.round((line.effectiveUnitPricePaise / variant.pricePaise) * 100)),
        };
      })
    : [];

  useGSAP(
    () => {
      if (prefersReduced || !barsRef.current) return;
      const bars = barsRef.current.querySelectorAll<HTMLElement>("[data-tier-bar]");
      gsap.fromTo(
        bars,
        { scaleX: 0.72, transformOrigin: "left center" },
        { scaleX: 1, duration: 0.42, stagger: 0.05, ease: MOTION.easeOut, clearProps: "transform" }
      );
    },
    { scope: barsRef, dependencies: [selectedProdId, selectedVarId, prefersReduced] }
  );

  if (!product || !variant) return null;

  return (
    <div className="border border-indigo bg-white">
      <div className="grid grid-cols-1 gap-4 border-b border-rule bg-lilac/55 p-5 sm:grid-cols-2">
        <div>
          <label htmlFor="ppc-prod" className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            Catalogue Standard
          </label>
          <select
            id="ppc-prod"
            value={product.id}
            onChange={(e) => {
              const nextP = products.find((p) => p.id === e.target.value);
              setSelectedProdId(e.target.value);
              setSelectedVarId(nextP?.variants[0]?.id ?? "");
            }}
            className="mt-1.5 w-full border border-rule bg-paper px-3 py-2 text-sm text-indigo"
          >
            {products.map((p) => (
              <option key={p.id} value={p.id}>
                {p.shortCode} — {p.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ppc-var" className="block font-mono text-[10px] font-semibold uppercase tracking-[0.16em] text-ink-muted">
            Pack Size
          </label>
          <select
            id="ppc-var"
            value={variant.id}
            onChange={(e) => setSelectedVarId(e.target.value)}
            className="mt-1.5 w-full border border-rule bg-paper px-3 py-2 text-sm text-indigo"
          >
            {product.variants.map((v) => (
              <option key={v.id} value={v.id}>
                {v.label} ({formatInr(v.pricePaise)} base)
              </option>
            ))}
          </select>
        </div>
      </div>

      <div ref={barsRef} className="divide-y divide-rule">
        {rows.map((r) => (
          <div key={r.qty} className="grid grid-cols-1 gap-3 p-4 sm:grid-cols-12 sm:items-center sm:px-6">
            <div className="sm:col-span-3">
              <p className="font-mono text-xs font-bold uppercase text-indigo">
                {r.qty} pack{r.qty > 1 ? "s" : ""}
              </p>
              <p className="text-[11px] text-ink-muted">
                {r.tier.discountPercent === 0 ? "Standard rate" : `${r.tier.discountPercent}% volume tier`}
              </p>
            </div>
            <div className="sm:col-span-5">
              <div className="h-3 w-full bg-lilac">
                <div
                  data-tier-bar
                  className="h-full bg-indigo transition-all duration-300"
                  style={{ width: `${r.barPct}%` }}
                />
              </div>
              <p className="mt-1 font-mono text-[10px] text-ink-muted tabular-nums">
                Effective per pack: {formatInr(r.unitEffective)}
                {r.savings > 0 ? ` · Saves ${formatInr(r.savings)}` : ""}
              </p>
            </div>
            <div className="text-left sm:col-span-4 sm:text-right">
              <p className="font-serif text-2xl font-semibold text-indigo tabular-nums">
                {formatInr(r.lineTotal)}
              </p>
              <p className="font-mono text-[10px] text-ink-muted tabular-nums">
                Incl. GST (18% sample): {formatInr(r.taxIncluded)}
              </p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper px-5 py-3.5 text-xs">
        <span className="text-ink-muted">
          Exact same <code className="font-mono">calculateOrderTotals()</code> formula runs at cart and checkout. Pack-cost comparison only — no dosing or preparation advice.
        </span>
        <Link href={`/products/${product.slug}`} className="font-mono text-[11px] font-semibold uppercase tracking-wider text-indigo underline underline-offset-4">
          Open {product.shortCode} →
        </Link>
      </div>
    </div>
  );
}
