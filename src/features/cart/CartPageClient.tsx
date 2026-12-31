"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { AlertTriangle, Minus, Plus, Trash2 } from "lucide-react";
import { useStore } from "@/components/providers/StoreProviders";
import { formatInr } from "@/lib/money";

interface RepricedLine {
  variantId: string;
  productSlug: string;
  imageUrl: string;
  sku: string;
  productName: string;
  variantLabel: string;
  unitPricePaise: number;
  qty: number;
  discountPercent: number;
  lineSubtotalPaise: number;
  lineDiscountPaise: number;
  lineTotalPaise: number;
  stockQty: number;
}

interface RepriceResponse {
  lines: RepricedLine[];
  totals: {
    unitCount: number;
    subtotalPaise: number;
    discountPaise: number;
    shippingPaise: number;
    codFeePaise: number;
    taxIncludedPaise: number;
    totalPaise: number;
    freeShippingGapPaise: number;
  };
  warnings: string[];
  feesDisabled: boolean;
}

export function CartPageClient() {
  const { items, updateQty, removeItem, hydrated } = useStore();
  const [data, setData] = useState<RepriceResponse | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!hydrated || items.length === 0) return;
    let cancelled = false;
    fetch("/api/cart/reprice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        lines: items.map((i) => ({ variantId: i.variantId, qty: i.qty })),
        paymentMethod: "demo_online",
      }),
    })
      .then((r) => {
        if (!cancelled) setLoading(true);
        return r.json();
      })
      .then((json) => {
        if (!cancelled && json.totals) {
          setData(json as RepriceResponse);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [items, hydrated]);

  if (!hydrated) {
    return <p className="py-10 text-base text-indigo-muted">Loading cart…</p>;
  }

  if (items.length === 0) {
    return (
      <div className="border border-rule bg-lilac p-12 text-center">
        <h2 className="font-serif text-2xl font-semibold text-indigo">
          Your cart is empty
        </h2>
        <p className="mt-2 text-base text-indigo-muted">
          Add fictional reference packs from the catalogue to check INR volume discounts and run the demo checkout.
        </p>
        <Link
          href="/shop"
          className="mt-6 inline-block bg-indigo px-6 py-4 text-base font-semibold text-lilac hover:bg-indigo-soft"
        >
          Browse catalogue
        </Link>
      </div>
    );
  }

  const lines = data?.lines ?? [];
  const totals = data?.totals;

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-8">
        {data?.warnings && data.warnings.length > 0 ? (
          <div className="border border-amber-700/35 bg-amber-950/60 p-4 text-base text-amber-200">
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
              <ul className="space-y-1">
                {data.warnings.map((w) => (
                  <li key={w}>{w}</li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}

        <div className="divide-y divide-rule border border-rule bg-lilac">
          {(lines.length > 0 ? lines : items).map((line) => {
            const priced = "lineTotalPaise" in line ? line : null;
            const stock = priced ? priced.stockQty : 99;
            return (
              <div key={line.variantId} className="flex flex-col gap-4 p-4 sm:flex-row sm:items-center sm:p-6">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden border border-rule bg-indigo">
                  <Image
                    src={line.imageUrl}
                    alt={line.productName}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                </div>
                <div className="min-w-0 flex-1">
                  <Link
                    href={`/products/${line.productSlug}`}
                    className="font-serif text-base font-semibold text-indigo hover:text-indigo"
                  >
                    {line.productName}
                  </Link>
                  <p className="text-xs text-indigo-muted">
                    {line.variantLabel} · <span className="font-mono">{line.sku}</span>
                  </p>
                  <p className="mt-1 text-xs text-indigo-muted tabular-nums">
                    Unit price: {formatInr(line.unitPricePaise)}
                    {priced && priced.discountPercent > 0 ? (
                      <span className="ml-2 font-semibold text-indigo">
                        -{priced.discountPercent}% volume tier
                      </span>
                    ) : null}
                  </p>
                  {stock <= 5 && stock > 0 ? (
                    <p className="mt-1 text-xs font-medium text-amber-700">
                      Only {stock} left in stock
                    </p>
                  ) : null}
                </div>
                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="inline-flex items-center border border-rule bg-paper">
                    <button
                      type="button"
                      onClick={() => updateQty(line.variantId, line.qty - 1)}
                      aria-label={`Decrease quantity for ${line.productName}`}
                      className="p-2 text-indigo hover:bg-lilac/50"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[2.25rem] text-center text-base font-semibold tabular-nums">
                      {line.qty}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateQty(line.variantId, line.qty + 1)}
                      aria-label={`Increase quantity for ${line.productName}`}
                      className="p-2 text-indigo hover:bg-lilac/50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-serif text-base font-semibold tabular-nums text-indigo">
                      {formatInr(
                        priced ? priced.lineTotalPaise : line.unitPricePaise * line.qty
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeItem(line.variantId)}
                      aria-label={`Remove ${line.productName}`}
                      className="p-2 text-indigo-muted hover:text-red-300"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <aside className="lg:col-span-4">
        <div className="sticky top-24 border border-rule bg-lilac p-6">
          <h2 className="font-mono text-xs font-semibold uppercase tracking-[0.16em] text-indigo">
            Order Summary {loading ? "(updating…)" : ""}
          </h2>
          {totals ? (
            <dl className="mt-4 space-y-2.5 text-base">
              <div className="flex justify-between">
                <dt className="text-indigo-muted">Units</dt>
                <dd className="font-medium tabular-nums">{totals.unitCount}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-indigo-muted">Subtotal</dt>
                <dd className="font-medium tabular-nums">{formatInr(totals.subtotalPaise)}</dd>
              </div>
              {totals.discountPaise > 0 ? (
                <div className="flex justify-between text-indigo">
                  <dt>Volume discount</dt>
                  <dd className="font-semibold tabular-nums">
                    -{formatInr(totals.discountPaise)}
                  </dd>
                </div>
              ) : null}
              <div className="flex justify-between">
                <dt className="text-indigo-muted">Demo shipping</dt>
                <dd className="font-medium tabular-nums">
                  {totals.shippingPaise === 0 ? "Free" : formatInr(totals.shippingPaise)}
                </dd>
              </div>
              <div className="flex justify-between text-xs text-indigo-muted">
                <dt>Included sample GST (18%)</dt>
                <dd className="tabular-nums">{formatInr(totals.taxIncludedPaise)}</dd>
              </div>
              <div className="flex justify-between border-t border-rule pt-4 text-base font-semibold text-indigo">
                <dt>Estimated Total</dt>
                <dd className="font-serif text-2xl tabular-nums">
                  {formatInr(totals.totalPaise)}
                </dd>
              </div>
              {totals.freeShippingGapPaise > 0 ? (
                <p className="text-xs text-indigo-muted">
                  Add <strong className="tabular-nums">{formatInr(totals.freeShippingGapPaise)}</strong> more for free demo shipping.
                </p>
              ) : null}
            </dl>
          ) : null}

          <Link
            href="/checkout"
            className="mt-6 block w-full bg-indigo px-6 py-4 text-center text-base font-semibold text-lilac transition-colors hover:bg-indigo-soft"
          >
            Proceed to demo checkout
          </Link>
          <p className="mt-4 text-xs leading-relaxed text-indigo-muted">
            No real payment card details are collected. Checkout runs locally with atomic stock checks.
          </p>
        </div>
      </aside>
    </div>
  );
}
