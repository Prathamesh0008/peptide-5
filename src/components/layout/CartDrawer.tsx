"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { Minus, Plus, Trash2, X } from "lucide-react";
import { useStore } from "@/components/providers/StoreProviders";
import { formatInr } from "@/lib/money";

export function CartDrawer() {
  const { items, itemCount, subtotalPaise, cartOpen, setCartOpen, updateQty, removeItem } = useStore();
  const closeRef = useRef<HTMLButtonElement | null>(null);
  useEffect(() => {
    if (!cartOpen) return;
    closeRef.current?.focus();
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setCartOpen(false); };
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [cartOpen, setCartOpen]);
  if (!cartOpen) return null;

  return (
    <div className="fixed inset-0 z-[80] flex justify-end bg-indigo/45 backdrop-blur-[1px]">
      <div className="flex-1" onClick={() => setCartOpen(false)} aria-hidden="true" />
      <aside role="dialog" aria-modal="true" aria-label="Cart ledger" className="flex h-full w-full max-w-md flex-col border-l border-indigo bg-paper shadow-2xl">
        <div className="flex items-center justify-between border-b border-rule bg-lilac px-6 py-4">
          <div>
            <h2 className="font-serif text-2xl text-indigo">Ledger Cart ({itemCount})</h2>
            <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-muted">Demo INR Totals</p>
          </div>
          <button ref={closeRef} type="button" onClick={() => setCartOpen(false)} aria-label="Close cart" className="p-2 text-indigo"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-serif text-2xl text-indigo">No standards in cart</p>
              <Link href="/shop" onClick={() => setCartOpen(false)} className="mt-5 inline-block bg-indigo px-5 py-2.5 text-xs font-semibold uppercase tracking-wider text-paper">Browse catalogue</Link>
            </div>
          ) : (
            <ul className="divide-y divide-rule">
              {items.map((item) => (
                <li key={item.variantId} className="flex gap-4 py-4">
                  <div className="relative h-16 w-16 shrink-0 border border-rule bg-white">
                    <Image src={item.imageUrl} alt={item.productName} fill sizes="64px" className="object-cover" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <Link href={`/products/${item.productSlug}`} onClick={() => setCartOpen(false)} className="truncate font-serif text-lg text-indigo hover:underline">{item.productName}</Link>
                      <button type="button" onClick={() => removeItem(item.variantId)} aria-label={`Remove ${item.productName}`} className="text-ink-muted hover:text-red-700"><Trash2 className="h-4 w-4" /></button>
                    </div>
                    <p className="font-mono text-[11px] text-ink-muted">{item.sku} · {item.variantLabel}</p>
                    <div className="mt-2 flex items-center justify-between">
                      <div className="inline-flex items-center border border-rule bg-white">
                        <button type="button" onClick={() => updateQty(item.variantId, item.qty - 1)} aria-label="Decrease qty" className="p-1"><Minus className="h-3 w-3" /></button>
                        <span className="min-w-[1.8rem] text-center font-mono text-xs tabular-nums">{item.qty}</span>
                        <button type="button" onClick={() => updateQty(item.variantId, item.qty + 1)} aria-label="Increase qty" className="p-1"><Plus className="h-3 w-3" /></button>
                      </div>
                      <span className="font-mono text-sm font-semibold tabular-nums text-indigo">{formatInr(item.unitPricePaise * item.qty)}</span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
        {items.length > 0 ? (
          <div className="border-t border-rule bg-lilac/60 p-6">
            <div className="flex items-baseline justify-between">
              <span className="font-mono text-xs uppercase tracking-wider text-ink-muted">Pre-tier subtotal</span>
              <span className="font-serif text-2xl font-semibold tabular-nums text-indigo">{formatInr(subtotalPaise)}</span>
            </div>
            <div className="mt-4 grid grid-cols-2 gap-3">
              <Link href="/cart" onClick={() => setCartOpen(false)} className="border border-indigo py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-indigo">View cart</Link>
              <Link href="/checkout" onClick={() => setCartOpen(false)} className="bg-indigo py-2.5 text-center text-xs font-semibold uppercase tracking-wider text-paper">Checkout</Link>
            </div>
          </div>
        ) : null}
      </aside>
    </div>
  );
}
