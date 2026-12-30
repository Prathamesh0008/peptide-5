import crypto from "node:crypto";
import type Database from "better-sqlite3";
import { isLiveMode } from "../env";

export type DemoPaymentOutcome = "succeeded" | "failed" | "cancelled";

export interface PaymentAdapterStatus {
  demoEnabled: boolean;
  codEnabled: boolean;
  liveConfigured: boolean;
  providerName: string;
}

export function getPaymentAdapterStatus(): PaymentAdapterStatus {
  const liveConfigured = Boolean(
    process.env.PAYMENT_KEY_ID && process.env.PAYMENT_KEY_SECRET
  );
  const demoEnabled =
    !isLiveMode() && process.env.ENABLE_DEMO_PAYMENT !== "false";
  const codEnabled = !isLiveMode() && process.env.ENABLE_COD !== "false";

  return {
    demoEnabled,
    codEnabled,
    liveConfigured,
    providerName: liveConfigured
      ? "live_configured"
      : demoEnabled
        ? "local_simulator"
        : "unconfigured",
  };
}

export function applySimulatedPaymentEvent(
  db: Database.Database,
  input: {
    orderId: string;
    outcome: DemoPaymentOutcome;
    providerEventId: string;
    expectedAmountPaise: number;
  }
): {
  ok: true;
  paymentStatus: "paid" | "failed" | "cancelled";
  duplicate: boolean;
} | { ok: false; error: string } {
  if (isLiveMode()) {
    return {
      ok: false,
      error: "Simulated payments are disabled in live mode.",
    };
  }

  const tx = db.transaction(() => {
    const existingEvent = db
      .prepare(
        `SELECT outcome FROM payment_events WHERE provider_event_id = ?`
      )
      .get(input.providerEventId) as { outcome: string } | undefined;

    if (existingEvent) {
      const currentOrder = db
        .prepare(`SELECT payment_status FROM orders WHERE id = ?`)
        .get(input.orderId) as
        | { payment_status: "paid" | "failed" | "cancelled" }
        | undefined;
      return {
        ok: true as const,
        paymentStatus: currentOrder?.payment_status ?? "failed",
        duplicate: true,
      };
    }

    const order = db
      .prepare(
        `SELECT id, total_paise, payment_method, payment_status, fulfilment_status FROM orders WHERE id = ?`
      )
      .get(input.orderId) as
      | {
          id: string;
          total_paise: number;
          payment_method: string;
          payment_status: string;
          fulfilment_status: string;
        }
      | undefined;

    if (!order) {
      return { ok: false as const, error: "Order not found." };
    }
    if (order.payment_method !== "demo_online") {
      return {
        ok: false as const,
        error: "Only demo online orders accept simulated payment events.",
      };
    }
    if (order.total_paise !== input.expectedAmountPaise) {
      return {
        ok: false as const,
        error: "Amount mismatch against authoritative order total.",
      };
    }
    if (order.payment_status === "paid") {
      return {
        ok: true as const,
        paymentStatus: "paid" as const,
        duplicate: true,
      };
    }

    const nextPaymentStatus: "paid" | "failed" | "cancelled" =
      input.outcome === "succeeded"
        ? "paid"
        : input.outcome === "cancelled"
          ? "cancelled"
          : "failed";

    db.prepare(
      `
      INSERT INTO payment_events (id, provider_event_id, order_id, provider, outcome, amount_paise, currency)
      VALUES (?, ?, ?, 'local_simulator', ?, ?, 'INR')
    `
    ).run(
      crypto.randomUUID(),
      input.providerEventId,
      order.id,
      nextPaymentStatus,
      order.total_paise
    );

    const nextFulfilment =
      nextPaymentStatus === "paid" && order.fulfilment_status === "placed"
        ? "confirmed"
        : order.fulfilment_status;

    db.prepare(
      `UPDATE orders SET payment_status = ?, fulfilment_status = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(nextPaymentStatus, nextFulfilment, order.id);

    const message =
      nextPaymentStatus === "paid"
        ? "Demo payment simulator recorded a successful payment."
        : nextPaymentStatus === "cancelled"
          ? "Demo payment was cancelled. Stock reserved remains editable/recoverable."
          : "Demo payment failed. Cart remains recoverable for retry.";

    db.prepare(
      `INSERT INTO order_events (id, order_id, kind, status, message, actor) VALUES (?, ?, 'payment', ?, ?, 'local_simulator')`
    ).run(crypto.randomUUID(), order.id, nextPaymentStatus, message);

    return {
      ok: true as const,
      paymentStatus: nextPaymentStatus,
      duplicate: false,
    };
  });

  return tx.immediate();
}
