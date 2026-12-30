"use client";

import { useState } from "react";
import { formatInr } from "@/lib/money";
import type { FullOrderView } from "@/server/orders";
import type { OutboxMailMessage } from "@/server/providers/mail";
import type {
  BatchDocRecord,
  EnquiryRecord,
  ProductRecord,
} from "@/server/queries";

interface AdminProps {
  initialStats: {
    productCount: number;
    lowStockCount: number;
    orderCount: number;
    openEnquiryCount: number;
  };
  initialProducts: ProductRecord[];
  initialOrders: FullOrderView[];
  initialDocuments: BatchDocRecord[];
  initialEnquiries: EnquiryRecord[];
  initialOutbox: OutboxMailMessage[];
}

export function AdminConsole({
  initialStats,
  initialProducts,
  initialOrders,
  initialDocuments,
  initialEnquiries,
  initialOutbox,
}: AdminProps) {
  const [tab, setTab] = useState<"inventory" | "orders" | "documents" | "enquiries" | "outbox">("inventory");
  const [products, setProducts] = useState(initialProducts);
  const [orders, setOrders] = useState(initialOrders);
  const [enquiries, setEnquiries] = useState(initialEnquiries);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [docProductId, setDocProductId] = useState(initialProducts[0]?.id ?? "");
  const [docBatchCode, setDocBatchCode] = useState("");
  const [docStatus, setDocStatus] = useState<"available" | "missing" | "archived">("available");
  const [docDate, setDocDate] = useState("2026-12-30");
  const [docSummary, setDocSummary] = useState("Synthetic batch summary added via admin.");

  async function saveVariant(
    variantId: string,
    payload: {
      label: string;
      pricePaise: number;
      compareAtPaise: number | null;
      stockQty: number;
      lowStockThreshold: number;
      active: boolean;
    }
  ) {
    setFeedback(null);
    const res = await fetch("/api/admin/variants", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: variantId, ...payload }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Failed to save variant.");
      return;
    }
    setProducts((prev) =>
      prev.map((p) => ({
        ...p,
        variants: p.variants.map((v) =>
          v.id === variantId ? { ...v, ...payload } : v
        ),
      }))
    );
    setFeedback(`Saved variant ${payload.label} (${formatInr(payload.pricePaise)}, stock ${payload.stockQty}).`);
  }

  async function updateOrder(orderId: string, fulfilmentStatus: string, trackingRef: string) {
    setFeedback(null);
    const res = await fetch("/api/admin/orders", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId, fulfilmentStatus, trackingRef }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Failed to update order.");
      return;
    }
    setOrders((prev) => prev.map((o) => (o.id === orderId ? data.order : o)));
    setFeedback(`Updated ${data.order.orderNumber} → ${fulfilmentStatus}. Outbox preview written.`);
  }

  async function saveDocument(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const res = await fetch("/api/admin/documents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: docProductId,
        batchCode: docBatchCode,
        status: docStatus,
        issuedDate: docDate,
        summary: docSummary,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      setFeedback(data.error || "Could not save document.");
      return;
    }
    setFeedback(`Batch document ${docBatchCode} (${docStatus}) saved. Refresh to see updated directory.`);
    setDocBatchCode("");
  }

  async function updateEnquiry(id: string, status: "open" | "in_review" | "resolved") {
    const res = await fetch("/api/admin/enquiries", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    if (res.ok) {
      setEnquiries((prev) => prev.map((e) => (e.id === id ? { ...e, status } : e)));
      setFeedback(`Enquiry marked ${status}.`);
    }
  }

  return (
    <div className="space-y-8">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {[
          { label: "Products", value: initialStats.productCount },
          { label: "Low/OOS variants", value: initialStats.lowStockCount },
          { label: "Orders", value: orders.length },
          { label: "Open enquiries", value: enquiries.filter((e) => e.status !== "resolved").length },
        ].map((stat) => (
          <div key={stat.label} className="border border-rule bg-white p-4">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-indigo-muted">
              {stat.label}
            </p>
            <p className="mt-1 font-serif text-3xl font-semibold tabular-nums text-indigo">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      {feedback ? (
        <p role="status" className="border border-indigo/40 bg-lilac/60 px-4 py-3 text-sm font-medium text-indigo">
          {feedback}
        </p>
      ) : null}

      <div className="flex flex-wrap gap-2 border-b border-rule pb-3">
        {(
          [
            ["inventory", "Products & Stock"],
            ["orders", "Orders"],
            ["documents", "Batch Documents"],
            ["enquiries", "Enquiries & Restock"],
            ["outbox", "Local Outbox"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`px-4 py-2 text-xs font-semibold uppercase tracking-[0.12em] ${
              tab === id
                ? "bg-indigo text-lilac"
                : "border border-rule bg-white text-indigo hover:border-indigo"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {tab === "inventory" ? (
        <div className="space-y-4">
          {products.map((product) => (
            <div key={product.id} className="border border-rule bg-white p-4 sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule pb-3">
                <div>
                  <h2 className="font-serif text-lg font-semibold text-indigo">
                    {product.name}
                  </h2>
                  <p className="font-mono text-xs text-indigo-muted">
                    {product.shortCode} · Batch: {product.batchCode || "none"} · {product.categoryName}
                  </p>
                </div>
              </div>
              <div className="mt-3 overflow-x-auto">
                <table className="min-w-full text-left text-xs">
                  <thead className="font-mono uppercase text-indigo-muted">
                    <tr>
                      <th className="py-2 pr-3">SKU</th>
                      <th className="py-2 pr-3">Label</th>
                      <th className="py-2 pr-3">Price (₹)</th>
                      <th className="py-2 pr-3">Stock</th>
                      <th className="py-2 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-rule">
                    {product.variants.map((v) => (
                      <VariantRow key={v.id} variant={v} onSave={saveVariant} />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {tab === "orders" ? (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <p className="border border-rule bg-white p-8 text-sm text-indigo-muted">
              No demo orders yet.
            </p>
          ) : (
            orders.map((ord) => (
              <OrderRow key={ord.id} order={ord} onUpdate={updateOrder} />
            ))
          )}
        </div>
      ) : null}

      {tab === "documents" ? (
        <div className="space-y-6">
          <form onSubmit={saveDocument} className="grid grid-cols-1 gap-4 border border-rule bg-white p-6 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold">Product</label>
              <select
                value={docProductId}
                onChange={(e) => setDocProductId(e.target.value)}
                className="mt-1 w-full border border-rule bg-paper px-3 py-2 text-sm"
              >
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.shortCode} — {p.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">Batch code</label>
              <input
                required
                value={docBatchCode}
                onChange={(e) => setDocBatchCode(e.target.value)}
                placeholder="NLA-2699-A"
                className="mt-1 w-full border border-rule bg-paper px-3 py-2 font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold">Status</label>
              <select
                value={docStatus}
                onChange={(e) =>
                  setDocStatus(e.target.value as "available" | "missing" | "archived")
                }
                className="mt-1 w-full border border-rule bg-paper px-3 py-2 text-sm"
              >
                <option value="available">available</option>
                <option value="missing">missing</option>
                <option value="archived">archived</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold">Issue date</label>
              <input
                type="date"
                required
                value={docDate}
                onChange={(e) => setDocDate(e.target.value)}
                className="mt-1 w-full border border-rule bg-paper px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold">Summary note</label>
              <input
                value={docSummary}
                onChange={(e) => setDocSummary(e.target.value)}
                className="mt-1 w-full border border-rule bg-paper px-3 py-2 text-sm"
              />
            </div>
            <div className="sm:col-span-2">
              <button
                type="submit"
                className="bg-indigo px-5 py-2.5 text-xs font-semibold text-lilac"
              >
                Associate batch document
              </button>
            </div>
          </form>

          <div className="overflow-x-auto border border-rule bg-white">
            <table className="min-w-full divide-y divide-rule text-left text-xs">
              <thead className="bg-lilac/50 font-mono uppercase text-indigo-muted">
                <tr>
                  <th className="px-4 py-2.5">Batch</th>
                  <th className="px-4 py-2.5">Product</th>
                  <th className="px-4 py-2.5">Status</th>
                  <th className="px-4 py-2.5">Issued</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {initialDocuments.map((d) => (
                  <tr key={d.id}>
                    <td className="px-4 py-2.5 font-mono font-semibold">{d.batchCode}</td>
                    <td className="px-4 py-2.5">{d.productName}</td>
                    <td className="px-4 py-2.5 uppercase">{d.status}</td>
                    <td className="px-4 py-2.5 font-mono">{d.issuedDate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}

      {tab === "enquiries" ? (
        <div className="space-y-3">
          {enquiries.length === 0 ? (
            <p className="border border-rule bg-white p-8 text-sm text-indigo-muted">
              No enquiries, callbacks, batch requests or restock alerts yet.
            </p>
          ) : (
            enquiries.map((enq) => (
              <div key={enq.id} className="flex flex-wrap items-start justify-between gap-4 border border-rule bg-white p-4 text-sm">
                <div>
                  <p className="font-mono text-[11px] uppercase text-indigo">
                    {enq.type} · {enq.status}
                  </p>
                  <p className="mt-0.5 font-semibold text-indigo">
                    {enq.subject || enq.email}
                  </p>
                  <p className="text-xs text-indigo-muted">
                    {enq.name ? `${enq.name} · ` : ""}{enq.email}
                    {enq.batchCode ? ` · Batch ${enq.batchCode}` : ""}
                  </p>
                  {enq.message ? <p className="mt-1 text-xs text-indigo">{enq.message}</p> : null}
                </div>
                <div className="flex gap-2">
                  {(["open", "in_review", "resolved"] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => updateEnquiry(enq.id, st)}
                      className={`px-2.5 py-1 text-[11px] font-semibold uppercase ${
                        enq.status === st
                          ? "bg-indigo text-lilac"
                          : "border border-rule bg-paper text-indigo"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      ) : null}

      {tab === "outbox" ? (
        <div className="space-y-3">
          {initialOutbox.length === 0 ? (
            <p className="border border-rule bg-white p-8 text-sm text-indigo-muted">
              Local outbox is empty. Trigger an order, reset request or form submission to inspect email previews.
            </p>
          ) : (
            initialOutbox.map((mail) => (
              <article key={mail.id} className="border border-rule bg-white p-4 text-xs">
                <p className="font-mono text-[11px] uppercase text-indigo">
                  {mail.kind} → {mail.to}
                </p>
                <p className="mt-1 text-sm font-semibold text-indigo">{mail.subject}</p>
                <pre className="mt-2 whitespace-pre-wrap border-t border-rule pt-2 font-mono text-[11px] text-indigo-muted">
                  {mail.bodyText}
                </pre>
              </article>
            ))
          )}
        </div>
      ) : null}
    </div>
  );
}

function VariantRow({
  variant,
  onSave,
}: {
  variant: ProductRecord["variants"][number];
  onSave: (
    id: string,
    payload: {
      label: string;
      pricePaise: number;
      compareAtPaise: number | null;
      stockQty: number;
      lowStockThreshold: number;
      active: boolean;
    }
  ) => Promise<void>;
}) {
  const [priceRupees, setPriceRupees] = useState(String(variant.pricePaise / 100));
  const [stock, setStock] = useState(String(variant.stockQty));
  return (
    <tr>
      <td className="py-2 pr-3 font-mono">{variant.sku}</td>
      <td className="py-2 pr-3">{variant.label}</td>
      <td className="py-2 pr-3">
        <input
          aria-label={`Price in rupees for ${variant.sku}`}
          type="number"
          min={1}
          value={priceRupees}
          onChange={(e) => setPriceRupees(e.target.value)}
          className="w-24 border border-rule bg-paper px-2 py-1 tabular-nums"
        />
      </td>
      <td className="py-2 pr-3">
        <input
          aria-label={`Stock for ${variant.sku}`}
          type="number"
          min={0}
          value={stock}
          onChange={(e) => setStock(e.target.value)}
          className="w-20 border border-rule bg-paper px-2 py-1 tabular-nums"
        />
      </td>
      <td className="py-2 text-right">
        <button
          type="button"
          onClick={() =>
            void onSave(variant.id, {
              label: variant.label,
              pricePaise: Math.max(100, Math.round(Number(priceRupees) * 100)),
              compareAtPaise: variant.compareAtPaise,
              stockQty: Math.max(0, Math.floor(Number(stock))),
              lowStockThreshold: variant.lowStockThreshold,
              active: variant.active,
            })
          }
          className="bg-indigo px-3 py-1 font-semibold text-lilac hover:bg-indigo-soft"
        >
          Save
        </button>
      </td>
    </tr>
  );
}

function OrderRow({
  order,
  onUpdate,
}: {
  order: FullOrderView;
  onUpdate: (orderId: string, status: string, trackingRef: string) => Promise<void>;
}) {
  const [status, setStatus] = useState<string>(order.fulfilmentStatus);
  const [trackingRef, setTrackingRef] = useState(order.trackingRef);

  return (
    <div className="border border-rule bg-white p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono text-sm font-semibold text-indigo">
            {order.orderNumber} · {formatInr(order.totalPaise)}
          </p>
          <p className="text-xs text-indigo-muted">
            {order.customerName} ({order.customerEmail}) · Payment:{" "}
            <strong className="uppercase">{order.paymentStatus}</strong>
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label={`Fulfilment status for ${order.orderNumber}`}
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="border border-rule bg-paper px-2.5 py-1.5 text-xs"
          >
            {["placed", "confirmed", "packed", "dispatched", "delivered", "cancelled"].map(
              (st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              )
            )}
          </select>
          <input
            aria-label={`Tracking reference for ${order.orderNumber}`}
            value={trackingRef}
            onChange={(e) => setTrackingRef(e.target.value)}
            placeholder="Tracking ref"
            className="w-36 border border-rule bg-paper px-2.5 py-1.5 font-mono text-xs"
          />
          <button
            type="button"
            onClick={() => void onUpdate(order.id, status, trackingRef)}
            className="bg-indigo px-3 py-1.5 text-xs font-semibold text-lilac"
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
}
