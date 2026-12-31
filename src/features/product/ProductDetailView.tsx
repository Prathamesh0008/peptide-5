"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Download, Minus, Plus } from "lucide-react";
import { useStore } from "@/components/providers/StoreProviders";
import { Accordion } from "@/components/ui/Accordion";
import { siteConfig } from "@/config/site";
import { calculateOrderTotals, formatInr } from "@/lib/money";
import type { ProductRecord } from "@/server/queries";

/* Exact indigopeptides.in/products/[slug] PDP layout */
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
  const kit10Each = Math.round(variant.pricePaise * 0.8);

  async function notify(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/enquiries", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ type: "restock", email, variantId: variant.id, subject: `Restock ${variant.sku}` }),
    });
    const d = (await res.json()) as { message?: string; error?: string };
    setMsg(res.ok ? d.message || "Alert logged." : d.error || "Error");
    if (res.ok) setEmail("");
  }

  return (
    <div className="space-y-16">
      {/* Top 2-column Hero matching indigopeptides.in PDP */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-6">
          <div className="glass-card relative aspect-square overflow-hidden rounded-2xl bg-black">
            <Image
              src={`${product.imageUrl}?v=3`}
              unoptimized
              alt={product.name}
              fill
              priority
              sizes="560px"
              className="object-cover"
            />
          </div>
          <p className="mt-4 text-xs text-indigo-muted">
            Studio presentation image · Preview catalogue pack specification.
          </p>
        </div>

        <div className="space-y-6 lg:col-span-6">
          <div className="space-y-2">
            <h1 className="font-sans text-5xl font-bold tracking-tight text-white">
              {product.name}
            </h1>
            <p className="text-xs text-indigo-muted tabular-nums">
              <strong className="text-white">{formatInr(variant.pricePaise)}</strong> for {variant.label.replace(/ pack$/i, "")} · {formatInr(kit10Each)} each in a kit of 10
            </p>
            <p className="inline-flex items-center gap-2 font-mono text-xs text-indigo-muted">
              <span className={`h-2 w-2 rounded-full ${oos ? "bg-amber-400" : "bg-emerald-400"}`} aria-hidden="true" />
              {oos ? "Between batches — notify me" : `${variant.stockQty} units in stock`}
            </p>
            <p className="pt-2 text-base leading-relaxed text-indigo-muted">{product.description}</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-indigo-muted">
              <span>Size</span>
              <span className="font-mono text-white">{variant.label.replace(/ pack$/i, "")}</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {product.variants.map((v) => {
                const selected = v.id === variant.id;
                return (
                  <button
                    key={v.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setSelectedId(v.id);
                      setQty(1);
                      setMsg(null);
                    }}
                    className={`rounded-lg border px-4 py-2 text-center transition-colors ${
                      selected
                        ? "border-indigo-brand bg-indigo-brand/20 text-white"
                        : "border-rule bg-lilac text-indigo-muted hover:border-indigo-soft/50 hover:text-white"
                    }`}
                  >
                    <span className="block font-sans text-xs font-bold">{v.label.replace(/ pack$/i, "")}</span>
                    <span className="block font-mono text-xs opacity-75">
                      {v.stockQty === 0 ? "notify" : formatInr(v.pricePaise)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="font-sans text-2xl font-bold tabular-nums text-white">
            {formatInr(activeLine.lineTotalPaise)}{" "}
            <span className="text-xs font-normal text-indigo-muted">
              {qty > 1 ? `for ${qty} packs` : "a pack"} · GST included
            </span>
          </p>

          {oos ? (
            <form onSubmit={notify} className="glass-surface space-y-4 rounded-xl p-6">
              <div className="space-y-1">
                <p className="font-mono text-xs uppercase tracking-widest text-indigo-muted">Between batches</p>
                <p className="font-sans text-base font-bold text-white">Get notified when restocked.</p>
                <p className="text-xs text-indigo-muted">Leave an email to log a restock alert for {variant.sku}.</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Your email"
                  className="glass-pill min-w-0 flex-1 rounded-full px-4 py-2 text-base text-white placeholder:text-indigo-muted"
                />
                <button type="submit" className="rounded-full bg-white px-6 py-2 text-xs font-bold text-paper hover:bg-indigo-soft">
                  Notify me
                </button>
              </div>
              {msg ? <p role="status" className="text-xs text-emerald-300">{msg}</p> : null}
            </form>
          ) : (
            <div className="glass-surface space-y-4 rounded-xl p-6">
              <div className="flex flex-wrap items-center gap-4">
                <div className="glass-pill inline-flex items-center rounded-full">
                  <button type="button" onClick={() => setQty((n) => Math.max(1, n - 1))} aria-label="Decrease qty" className="p-2 text-white"><Minus className="h-4 w-4" /></button>
                  <span className="min-w-8 text-center font-mono text-base font-bold tabular-nums text-white">{qty}</span>
                  <button type="button" onClick={() => setQty((n) => Math.min(variant.stockQty, n + 1))} aria-label="Increase qty" className="p-2 text-white"><Plus className="h-4 w-4" /></button>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    addItem(
                      {
                        variantId: variant.id,
                        productId: product.id,
                        productSlug: product.slug,
                        productName: product.name,
                        variantLabel: variant.label,
                        sku: variant.sku,
                        imageUrl: product.imageUrl,
                        unitPricePaise: variant.pricePaise,
                      },
                      qty,
                      true
                    )
                  }
                  className="h-12 flex-1 rounded-full bg-white px-6 text-xs font-bold text-paper transition-colors hover:bg-indigo-soft"
                >
                  Add {qty} to cart · {formatInr(activeLine.lineTotalPaise)}
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {siteConfig.pricing.volumeTiers.map((t) => (
                  <button
                    key={t.minQty}
                    type="button"
                    disabled={t.minQty > variant.stockQty}
                    onClick={() => setQty(t.minQty)}
                    className={`rounded-md border px-2 py-1 font-mono text-xs disabled:opacity-40 ${
                      qty === t.minQty ? "border-indigo-brand bg-indigo-brand/25 text-white" : "border-rule text-indigo-muted hover:text-white"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="flex flex-wrap gap-2">
            {[
              product.document?.batchCode ? `Sample PDF · ${product.document.batchCode}` : "Record pending",
              "Free delivery ₹12k+",
              "UPI or COD ready",
              "Preview workspace",
            ].map((pill) => (
              <span key={pill} className="glass-pill rounded-full px-4 py-1 font-mono text-xs text-indigo-muted">
                {pill}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom 2-column Details matching indigopeptides.in PDP */}
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="space-y-12 lg:col-span-7">
          <div className="glass-card space-y-6 rounded-2xl p-8">
            <h2 className="font-sans text-2xl font-bold text-white">Certificate of analysis</h2>
            <dl className="divide-y divide-rule text-xs">
              <div className="flex justify-between py-2">
                <dt className="text-indigo-muted">Batch</dt>
                <dd className="font-mono font-semibold text-white">{product.document?.batchCode || "Pending"}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-indigo-muted">Status</dt>
                <dd className="font-semibold uppercase text-indigo-soft">{product.document?.status || "Pending"}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-indigo-muted">Issued</dt>
                <dd className="font-mono text-white tabular-nums">{product.document?.issuedDate || "—"}</dd>
              </div>
              <div className="flex justify-between py-2">
                <dt className="text-indigo-muted">Format</dt>
                <dd className="text-white">Watermarked sample PDF</dd>
              </div>
            </dl>
            <div className="flex flex-wrap gap-4">
              <Link
                href={`/certificates/${product.slug}`}
                className="glass-pill inline-flex items-center rounded-full px-6 py-2 text-xs font-semibold text-white hover:border-indigo-soft"
              >
                Open certificate summary
              </Link>
              {product.document?.status === "available" ? (
                <a
                  href={`/api/documents/${product.document.id}/pdf`}
                  className="inline-flex items-center gap-2 rounded-full bg-indigo-brand px-6 py-2 text-xs font-semibold text-white hover:bg-indigo-soft hover:text-paper"
                >
                  <Download className="h-4 w-4" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
              ) : null}
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="font-sans text-2xl font-bold text-white">{product.name} at a glance</h2>
            <dl className="divide-y divide-rule border-y border-rule text-xs">
              <div className="grid grid-cols-3 gap-4 py-4">
                <dt className="text-indigo-muted">Code</dt>
                <dd className="col-span-2 font-mono text-white">{product.shortCode}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-4">
                <dt className="text-indigo-muted">Available sizes</dt>
                <dd className="col-span-2 text-white">{product.variants.map((v) => v.label).join(" · ")}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-4">
                <dt className="text-indigo-muted">Research area</dt>
                <dd className="col-span-2 text-white">{product.categoryName}</dd>
              </div>
              <div className="grid grid-cols-3 gap-4 py-4">
                <dt className="text-indigo-muted">Scope</dt>
                <dd className="col-span-2 text-white">Laboratory research catalogue preview only</dd>
              </div>
            </dl>
          </div>

          <div className="space-y-4">
            <h2 className="font-sans text-2xl font-bold text-white">{product.name} questions</h2>
            <Accordion
              idPrefix={`nl-pdp-${product.shortCode}`}
              items={[
                {
                  q: `How does ${product.name} bulk pricing work?`,
                  a: "Line discounts apply automatically: 3+ packs (−5%), 5+ packs (−10%), and 10+ kit (−20%), calculated consistently at cart and checkout.",
                },
                {
                  q: `Is there a sample certificate for ${product.name}?`,
                  a: product.document?.status === "available"
                    ? `Yes — batch ${product.document.batchCode} links to a watermarked sample PDF downloadable directly from this page.`
                    : "This entry currently models a pending record. Submit a request via the Certificates directory.",
                },
                {
                  q: "What is included in the INR price?",
                  a: "All pack prices shown are GST-inclusive (18% sample rate). Shipping is ₹199 below ₹12,000 and free above.",
                },
              ]}
            />
          </div>
        </div>

        <aside className="space-y-4 lg:col-span-5">
          <h2 className="font-sans text-base font-bold text-white">Also in {product.categoryName}</h2>
          <div className="space-y-4">
            {related.map((r) => (
              <Link
                key={r.id}
                href={`/products/${r.slug}`}
                className="glass-card flex items-center gap-4 rounded-xl p-4 transition-all hover:border-indigo-soft/50"
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-lg bg-black">
                  <Image src={`${r.imageUrl}?v=3`} unoptimized alt={r.name} fill sizes="64px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-sans text-base font-bold text-white">{r.name}</p>
                  <p className="font-mono text-xs text-indigo-muted">
                    {formatInr(r.minPricePaise)} · {r.inStock ? "in stock" : "between batches"}
                  </p>
                </div>
              </Link>
            ))}
            <Link
              href={`/collections/${product.categorySlug}`}
              className="glass-card block rounded-xl p-4 transition-all hover:border-indigo-soft/50"
            >
              <p className="font-sans text-base font-bold text-white">All {product.categoryName}</p>
              <p className="text-xs text-indigo-muted">See the whole range →</p>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
