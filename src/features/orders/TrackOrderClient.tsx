"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { CheckCircle2, Clock, Package } from "lucide-react";
import { formatInr } from "@/lib/money";
import type { FullOrderView } from "@/server/orders";
import { FULFILMENT_STEPS, getStepIndex } from "@/server/providers/delivery";

export function TrackOrderClient() {
  const sp = useSearchParams();
  const [orderNumber, setOrderNumber] = useState(sp.get("order") ?? "");
  const [token, setToken] = useState(sp.get("token") ?? "");
  const [order, setOrder] = useState<FullOrderView | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function lookup(num: string, tok: string) {
    if (!num.trim()) return;
    setBusy(true);
    setError(null);
    setOrder(null);
    try {
      const res = await fetch("/api/orders/lookup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderNumber: num.trim(), token: tok.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Order not found.");
        return;
      }
      setOrder(data.order as FullOrderView);
    } catch {
      setError("Network error while looking up the order.");
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    const o = sp.get("order");
    const t = sp.get("token") ?? "";
    if (!o) return;
    let cancelled = false;
    fetch("/api/orders/lookup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderNumber: o.trim(), token: t.trim() }),
    })
      .then((res) => res.json().then((data) => ({ ok: res.ok, data })))
      .then(({ ok, data }) => {
        if (cancelled) return;
        if (!ok) {
          setError(data.error || "Order not found.");
          setOrder(null);
        } else {
          setError(null);
          setOrder(data.order as FullOrderView);
        }
      })
      .catch(() => {
        if (!cancelled) setError("Network error while looking up the order.");
      });
    return () => {
      cancelled = true;
    };
  }, [sp]);

  const activeIdx = order ? getStepIndex(order.fulfilmentStatus) : -1;

  return (
    <div className="space-y-8">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void lookup(orderNumber, token);
        }}
        className="grid grid-cols-1 gap-4 border border-rule bg-lilac p-6 sm:grid-cols-12 sm:items-end"
      >
        <div className="sm:col-span-4">
          <label htmlFor="track-num" className="block text-xs font-semibold text-indigo">
            Order number
          </label>
          <input
            id="track-num"
            required
            value={orderNumber}
            onChange={(e) => setOrderNumber(e.target.value)}
            placeholder="NLA-123456"
            className="mt-2 w-full border border-rule bg-paper px-4 py-2 font-mono text-base text-indigo"
          />
        </div>
        <div className="sm:col-span-5">
          <label htmlFor="track-tok" className="block text-xs font-semibold text-indigo">
            Guest tracking token (optional if signed in as owner)
          </label>
          <input
            id="track-tok"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            placeholder="32-character receipt token"
            className="mt-2 w-full border border-rule bg-paper px-4 py-2 font-mono text-base text-indigo"
          />
        </div>
        <div className="sm:col-span-3">
          <button
            type="submit"
            disabled={busy}
            className="w-full bg-indigo px-6 py-2 text-base font-semibold text-lilac hover:bg-indigo-soft disabled:opacity-60"
          >
            {busy ? "Checking…" : "Look up order"}
          </button>
        </div>
      </form>

      {error ? (
        <div role="alert" className="border border-red-700/30 bg-red-950/60 p-4 text-base text-red-200">
          {error}
        </div>
      ) : null}

      {order ? (
        <div className="space-y-6 border border-rule bg-lilac p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4 border-b border-rule pb-6">
            <div>
              <p className="font-mono text-xs uppercase tracking-[0.16em] text-indigo">
                Saved Demo Order
              </p>
              <h2 className="mt-1 font-serif text-2xl font-semibold text-indigo tabular-nums">
                {order.orderNumber}
              </h2>
              <p className="mt-1 text-xs text-indigo-muted">
                {order.customerName} · {order.shippingAddress.city}, {order.shippingAddress.state} ({order.shippingAddress.pinCode})
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <span className="border border-rule bg-paper px-4 py-1 font-mono text-xs font-semibold uppercase">
                Payment: {order.paymentStatus}
              </span>
              <span className="bg-indigo px-4 py-1 font-mono text-xs font-semibold uppercase text-lilac">
                Fulfilment: {order.fulfilmentStatus}
              </span>
            </div>
          </div>

          {order.trackingRef ? (
            <p className="text-base text-indigo">
              Simulated dispatch reference:{" "}
              <span className="font-mono font-semibold text-indigo">
                {order.trackingRef}
              </span>
            </p>
          ) : null}

          {/* Fulfilment stepper */}
          {order.fulfilmentStatus !== "cancelled" ? (
            <ol className="grid grid-cols-2 gap-4 sm:grid-cols-5">
              {FULFILMENT_STEPS.map((step, idx) => {
                const done = idx <= activeIdx;
                return (
                  <li
                    key={step.status}
                    className={`border p-4 text-xs ${
                      done
                        ? "border-indigo-brand bg-lilac/60 font-semibold text-indigo"
                        : "border-rule bg-paper text-indigo-muted"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      {done ? (
                        <CheckCircle2 className="h-4 w-4 text-indigo" aria-hidden="true" />
                      ) : (
                        <Clock className="h-4 w-4 opacity-50" aria-hidden="true" />
                      )}
                      <span>{step.label}</span>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="border border-amber-700/30 bg-amber-950/60 p-4 text-base text-amber-200">
              This order was marked cancelled.
            </p>
          )}

          {/* Items */}
          <div className="border-t border-rule pt-6">
            <h3 className="flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-[0.14em] text-indigo">
              <Package className="h-4 w-4 text-indigo" aria-hidden="true" />
              Order lines ({order.unitCount} unit(s))
            </h3>
            <ul className="mt-4 divide-y divide-rule text-base">
              {order.items.map((it) => (
                <li key={it.id} className="flex items-center justify-between gap-4 py-2">
                  <div>
                    <p className="font-medium text-indigo">
                      {it.productName} ({it.variantLabel})
                    </p>
                    <p className="text-xs text-indigo-muted font-mono">
                      {it.sku} · Qty {it.qty} × {formatInr(it.unitPricePaise)}
                    </p>
                  </div>
                  <span className="font-semibold tabular-nums text-indigo">
                    {formatInr(it.lineTotalPaise)}
                  </span>
                </li>
              ))}
            </ul>
            <div className="mt-4 flex justify-between border-t border-rule pt-4 text-base font-semibold">
              <span>Total</span>
              <span className="tabular-nums">{formatInr(order.totalPaise)}</span>
            </div>
          </div>

          {/* Timeline log */}
          <div className="border-t border-rule pt-6">
            <h3 className="font-mono text-xs font-semibold uppercase tracking-[0.14em] text-indigo">
              Event timeline
            </h3>
            <ol className="mt-4 space-y-2.5 border-l-2 border-rule pl-4 text-xs">
              {order.events.map((ev) => (
                <li key={ev.id}>
                  <p className="font-semibold text-indigo uppercase">
                    {ev.kind}: {ev.status}
                  </p>
                  <p className="text-indigo-muted">{ev.message}</p>
                  <p className="font-mono text-xs text-indigo-muted/80">{ev.createdAt}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      ) : null}
    </div>
  );
}
