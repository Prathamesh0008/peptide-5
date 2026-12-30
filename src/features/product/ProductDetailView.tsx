"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Download, Minus, Plus } from "lucide-react";
import { useStore } from "@/components/providers/StoreProviders";
import { siteConfig } from "@/config/site";
import { calculateOrderTotals, formatInr } from "@/lib/money";
import type { ProductRecord } from "@/server/queries";

export function ProductDetailView({ product, related }: { product: ProductRecord; related: ProductRecord[] }) {
  const { addItem } = useStore();
  const initial = product.variants.find((v) => v.stockQty > 0) ?? product.variants[0]!;
  const [selectedId, setSelectedId] = useState(initial.id);
  const [qty, setQty] = useState(1);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  const variant = product.variants.find((v) => v.id === selectedId) ?? initial;
  const oos = variant.stockQty === 0;
  const calc = calculateOrderTotals(
    [{ variantId: variant.id, productId: product.id, sku: variant.sku, productName: product.name, variantLabel: variant.label, unitPricePaise: variant.pricePaise, qty }],
    { paymentMethod: "demo_online" }
  );
  const activeLine = calc.lines[0]!;

  async function notify(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "restock", email, variantId: variant.id, subject: `Restock ${variant.sku}` }),
    });
    const d = await res.json();
    setMsg(res.ok ? d.message : d.error || "Error");
    if (res.ok) setEmail("");
  }

  return (
    <div className="space-y-12">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <div className="relative aspect-square overflow-hidden border border-indigo bg-white">
            <Image src={product.imageUrl} alt={product.name} fill priority sizes="480px" className="object-cover" />
          </div>
          <p className="mt-2 font-mono text-[10px] uppercase tracking-wider text-ink-muted">
            Specimen art · Fictional demo packaging
          </p>
        </div>
        <div className="lg:col-span-7">
          <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-ink-muted">{product.shortCode} · {product.categoryName}</p>
          <h1 className="mt-2 font-serif text-4xl text-indigo sm:text-5xl">{product.name}</h1>
          <p className="mt-3 text-sm leading-relaxed text-ink-muted">{product.description}</p>

          <div className="mt-6 border border-indigo bg-white p-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <span className="font-serif text-3xl font-semibold tabular-nums text-indigo">{formatInr(variant.pricePaise)}</span>
              <span className={`font-mono text-xs font-semibold uppercase ${oos ? "text-red-700" : "text-indigo"}`}>
                {oos ? "Out of stock" : `${variant.stockQty} available`}
              </span>
            </div>

            <div className="mt-4 flex flex-wrap gap-2">
              {product.variants.map((v) => (
                <button key={v.id} type="button" aria-pressed={v.id === variant.id} onClick={() => { setSelectedId(v.id); setQty(1); setMsg(null); }} className={`border px-3.5 py-2 text-xs font-mono ${v.id === variant.id ? "border-indigo bg-indigo text-paper" : v.stockQty === 0 ? "border-rule bg-paper text-ink-muted line-through" : "border-rule bg-paper text-indigo hover:border-indigo"}`}>
                  {v.label} · {v.stockQty === 0 ? "notify" : formatInr(v.pricePaise)}
                </button>
              ))}
            </div>

            {/* Volume tier selector table matching indigopeptides pattern */}
            <div className="mt-5 divide-y divide-rule border border-rule">
              {siteConfig.pricing.volumeTiers.map((t) => {
                const sub = variant.pricePaise * t.minQty;
                const disc = Math.round((sub * t.discountPercent) / 100);
                const selected = activeLine.discountPercent === t.discountPercent && qty >= t.minQty;
                return (
                  <button
                    key={t.minQty}
                    type="button"
                    disabled={oos || t.minQty > variant.stockQty}
                    onClick={() => setQty(t.minQty)}
                    className={`flex w-full items-center justify-between px-3.5 py-2.5 text-left text-xs transition-colors disabled:opacity-45 ${selected ? "bg-lilac font-semibold text-indigo" : "bg-white hover:bg-paper"}`}
                  >
                    <span className="font-mono">{t.label}</span>
                    <span className="font-mono tabular-nums">{formatInr(sub - disc)} total</span>
                  </button>
                );
              })}
            </div>

            {oos ? (
              <form onSubmit={notify} className="mt-5 border border-rule bg-lilac/40 p-4">
                <p className="text-xs font-semibold text-indigo">Out of stock — log restock alert:</p>
                <div className="mt-2 flex gap-2">
                  <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="lab@example.com" className="flex-1 border border-rule bg-white px-3 py-2 text-sm" />
                  <button type="submit" className="bg-indigo px-4 py-2 font-mono text-xs uppercase text-paper">Notify</button>
                </div>
                {msg ? <p role="status" className="mt-2 text-xs text-indigo">{msg}</p> : null}
              </form>
            ) : (
              <div className="mt-5 flex flex-wrap gap-3">
                <div className="inline-flex items-center border border-rule bg-paper">
                  <button type="button" onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Decrease qty" className="p-2.5"><Minus className="h-4 w-4" /></button>
                  <span className="min-w-[2.4rem] text-center font-mono text-sm font-bold tabular-nums">{qty}</span>
                  <button type="button" onClick={() => setQty((n) => Math.min(variant.stockQty, n + 1))} aria-label="Increase qty" className="p-2.5"><Plus className="h-4 w-4" /></button>
                </div>
                <button type="button" onClick={() => addItem({ variantId: variant.id, productId: product.id, productSlug: product.slug, productName: product.name, variantLabel: variant.label, sku: variant.sku, imageUrl: product.imageUrl, unitPricePaise: variant.pricePaise }, qty, true)} className="flex-1 bg-indigo px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-paper hover:bg-indigo-soft">
                  Add {qty} to ledger cart · {formatInr(activeLine.lineTotalPaise)}
                </button>
              </div>
            )}
          </div>

          {/* COA summary row */}
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border border-rule bg-lilac/40 p-4 text-xs">
            <div>
              <p className="font-mono font-semibold text-indigo">Certificate / Batch: {product.document?.batchCode || "None linked"}</p>
              <p className="text-ink-muted">{product.document?.purityDemoValue || "Unavailable"} · Watermarked sample</p>
            </div>
            {product.document?.status === "available" ? (
              <a href={`/api/documents/${product.document.id}/pdf`} className="inline-flex items-center gap-1.5 bg-indigo px-3 py-1.5 font-mono text-[11px] uppercase text-paper">
                <Download className="h-3.5 w-3.5" /> PDF
              </a>
            ) : (
              <Link href="/certificates" className="font-mono underline text-indigo">Check certificates</Link>
            )}
          </div>
        </div>
      </div>

      <section className="border-t border-rule pt-8">
        <h2 className="font-serif text-3xl text-indigo">Also in {product.categoryName}</h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {related.map((r) => (
            <Link key={r.id} href={`/products/${r.slug}`} className="border border-rule bg-white p-4 hover:border-indigo">
              <p className="font-mono text-[10px] text-ink-muted">{r.shortCode}</p>
              <p className="mt-1 font-serif text-xl text-indigo">{r.name}</p>
              <p className="mt-2 font-mono text-xs font-semibold tabular-nums text-indigo">From {formatInr(r.minPricePaise)}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
