import crypto from "node:crypto";
import type Database from "better-sqlite3";
import { calculateOrderTotals, type OrderTotals } from "@/lib/money";
import { isFeesDisabledForTest } from "./env";
import { hashToken, safeEqualHex } from "./auth";
import type { FulfilmentStatus } from "./providers/delivery";
import { describeFulfilmentStatus } from "./providers/delivery";

export interface CheckoutInput {
  idempotencyKey: string;
  paymentMethod: "demo_online" | "cod";
  userId?: string | null;
  address: {
    fullName: string;
    email: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pinCode: string;
    institution?: string;
  };
  lines: { variantId: string; qty: number }[];
  notes?: string;
  disableFeesAndDiscounts?: boolean;
}

export interface CreatedOrderSummary {
  id: string;
  orderNumber: string;
  guestTrackingToken: string | null;
  duplicate: boolean;
  paymentMethod: "demo_online" | "cod";
  paymentStatus: string;
  fulfilmentStatus: FulfilmentStatus;
  totals: OrderTotals;
}

export type CreateOrderResult =
  | { ok: true; order: CreatedOrderSummary }
  | { ok: false; code: "OUT_OF_STOCK" | "NOT_FOUND" | "INVALID"; error: string };

function generateOrderNumber(): string {
  const num = crypto.randomInt(100000, 999999);
  return `NLA-${num}`;
}

export function createOrderAtomic(
  db: Database.Database,
  input: CheckoutInput
): CreateOrderResult {
  if (input.lines.length === 0) {
    return { ok: false, code: "INVALID", error: "Your cart is empty." };
  }

  // Merge duplicate variant lines safely
  const merged = new Map<string, number>();
  for (const line of input.lines) {
    const qty = Math.floor(line.qty);
    if (!Number.isFinite(qty) || qty <= 0) {
      return { ok: false, code: "INVALID", error: "Invalid quantity." };
    }
    merged.set(line.variantId, (merged.get(line.variantId) ?? 0) + qty);
  }

  const disableFees =
    input.disableFeesAndDiscounts ?? isFeesDisabledForTest();

  const tx = db.transaction((): CreateOrderResult => {
    // 1. Check idempotency key inside IMMEDIATE transaction
    const existing = db
      .prepare(
        `
        SELECT id, order_number, payment_method, payment_status, fulfilment_status,
               subtotal_paise, discount_paise, shipping_paise, cod_fee_paise,
               tax_included_paise, total_paise, unit_count
        FROM orders WHERE idempotency_key = ?
      `
      )
      .get(input.idempotencyKey) as
      | {
          id: string;
          order_number: string;
          payment_method: "demo_online" | "cod";
          payment_status: string;
          fulfilment_status: FulfilmentStatus;
          subtotal_paise: number;
          discount_paise: number;
          shipping_paise: number;
          cod_fee_paise: number;
          tax_included_paise: number;
          total_paise: number;
          unit_count: number;
        }
      | undefined;

    if (existing) {
      const existingItems = db
        .prepare(
          `SELECT product_id, variant_id, sku, product_name, variant_label, unit_price_paise,
                  qty, discount_percent, line_subtotal_paise, line_discount_paise, line_total_paise
           FROM order_items WHERE order_id = ?`
        )
        .all(existing.id) as Array<{
        product_id: string;
        variant_id: string;
        sku: string;
        product_name: string;
        variant_label: string;
        unit_price_paise: number;
        qty: number;
        discount_percent: number;
        line_subtotal_paise: number;
        line_discount_paise: number;
        line_total_paise: number;
      }>;

      return {
        ok: true,
        order: {
          id: existing.id,
          orderNumber: existing.order_number,
          guestTrackingToken: null,
          duplicate: true,
          paymentMethod: existing.payment_method,
          paymentStatus: existing.payment_status,
          fulfilmentStatus: existing.fulfilment_status,
          totals: {
            lines: existingItems.map((it) => ({
              variantId: it.variant_id,
              productId: it.product_id,
              sku: it.sku,
              productName: it.product_name,
              variantLabel: it.variant_label,
              unitPricePaise: it.unit_price_paise,
              qty: it.qty,
              discountPercent: it.discount_percent,
              lineSubtotalPaise: it.line_subtotal_paise,
              lineDiscountPaise: it.line_discount_paise,
              lineTotalPaise: it.line_total_paise,
              effectiveUnitPricePaise:
                it.qty > 0 ? Math.round(it.line_total_paise / it.qty) : it.unit_price_paise,
            })),
            unitCount: existing.unit_count,
            subtotalPaise: existing.subtotal_paise,
            discountPaise: existing.discount_paise,
            shippingPaise: existing.shipping_paise,
            codFeePaise: existing.cod_fee_paise,
            taxIncludedPaise: existing.tax_included_paise,
            totalPaise: existing.total_paise,
            freeShippingGapPaise: 0,
          },
        },
      };
    }

    // 2. Fetch authoritative variant rows & verify availability
    const pricedInputs = [];
    for (const [variantId, qty] of merged.entries()) {
      const row = db
        .prepare(
          `
          SELECT v.id as variant_id, v.product_id, v.sku, v.label as variant_label,
                 v.price_paise, v.stock_qty, v.active as v_active,
                 p.name as product_name, p.active as p_active
          FROM product_variants v
          JOIN products p ON p.id = v.product_id
          WHERE v.id = ?
        `
        )
        .get(variantId) as
        | {
            variant_id: string;
            product_id: string;
            sku: string;
            variant_label: string;
            price_paise: number;
            stock_qty: number;
            v_active: number;
            product_name: string;
            p_active: number;
          }
        | undefined;

      if (!row || !row.v_active || !row.p_active) {
        return {
          ok: false,
          code: "NOT_FOUND",
          error: "One of the items in your cart is no longer available.",
        };
      }

      if (row.stock_qty < qty) {
        return {
          ok: false,
          code: "OUT_OF_STOCK",
          error: `Only ${row.stock_qty} unit(s) remaining for ${row.product_name} (${row.variant_label}).`,
        };
      }

      // Atomic conditional stock decrement
      const updated = db
        .prepare(
          `UPDATE product_variants SET stock_qty = stock_qty - ?, updated_at = datetime('now') WHERE id = ? AND stock_qty >= ?`
        )
        .run(qty, variantId, qty);

      if (updated.changes !== 1) {
        throw new Error(
          `STOCK_RACE:${row.product_name} (${row.variant_label}) sold out.`
        );
      }

      pricedInputs.push({
        variantId: row.variant_id,
        productId: row.product_id,
        sku: row.sku,
        productName: row.product_name,
        variantLabel: row.variant_label,
        unitPricePaise: row.price_paise,
        qty,
      });
    }

    // 3. Calculate totals server-side in integer paise
    const totals = calculateOrderTotals(pricedInputs, {
      paymentMethod: input.paymentMethod,
      disableFeesAndDiscounts: disableFees,
    });

    const orderId = crypto.randomUUID();
    let orderNumber = generateOrderNumber();
    for (let attempt = 0; attempt < 5; attempt++) {
      const taken = db
        .prepare(`SELECT 1 FROM orders WHERE order_number = ?`)
        .get(orderNumber);
      if (!taken) break;
      orderNumber = generateOrderNumber();
    }

    const guestTrackingToken = crypto.randomBytes(16).toString("hex");
    const guestTrackingHash = hashToken(guestTrackingToken);
    const paymentStatus =
      input.paymentMethod === "cod" ? "cod_due" : "pending";
    const fulfilmentStatus: FulfilmentStatus = "placed";

    db.prepare(
      `
      INSERT INTO orders (
        id, order_number, idempotency_key, user_id,
        customer_name, customer_email, customer_phone,
        shipping_address_json, notes, guest_tracking_hash,
        payment_method, payment_status, fulfilment_status, tracking_ref,
        subtotal_paise, discount_paise, shipping_paise, cod_fee_paise,
        tax_included_paise, total_paise, unit_count
      ) VALUES (
        ?, ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?,
        ?, ?, ?, '',
        ?, ?, ?, ?,
        ?, ?, ?
      )
    `
    ).run(
      orderId,
      orderNumber,
      input.idempotencyKey,
      input.userId ?? null,
      input.address.fullName,
      input.address.email,
      input.address.phone,
      JSON.stringify(input.address),
      input.notes ?? "",
      guestTrackingHash,
      input.paymentMethod,
      paymentStatus,
      fulfilmentStatus,
      totals.subtotalPaise,
      totals.discountPaise,
      totals.shippingPaise,
      totals.codFeePaise,
      totals.taxIncludedPaise,
      totals.totalPaise,
      totals.unitCount
    );

    const insertItem = db.prepare(`
      INSERT INTO order_items (
        id, order_id, product_id, variant_id, sku, product_name, variant_label,
        unit_price_paise, qty, discount_percent, line_subtotal_paise, line_discount_paise, line_total_paise
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const line of totals.lines) {
      insertItem.run(
        crypto.randomUUID(),
        orderId,
        line.productId,
        line.variantId,
        line.sku,
        line.productName,
        line.variantLabel,
        line.unitPricePaise,
        line.qty,
        line.discountPercent,
        line.lineSubtotalPaise,
        line.lineDiscountPaise,
        line.lineTotalPaise
      );
    }

    db.prepare(
      `INSERT INTO order_events (id, order_id, kind, status, message, actor) VALUES (?, ?, 'fulfilment', 'placed', ?, 'customer')`
    ).run(crypto.randomUUID(), orderId, describeFulfilmentStatus("placed"));

    return {
      ok: true,
      order: {
        id: orderId,
        orderNumber,
        guestTrackingToken,
        duplicate: false,
        paymentMethod: input.paymentMethod,
        paymentStatus,
        fulfilmentStatus,
        totals,
      },
    };
  });

  try {
    return tx.immediate();
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("STOCK_RACE:")) {
      return {
        ok: false,
        code: "OUT_OF_STOCK",
        error: err.message.replace("STOCK_RACE:", ""),
      };
    }
    throw err;
  }
}

export interface FullOrderView {
  id: string;
  orderNumber: string;
  userId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: {
    fullName: string;
    email: string;
    phone: string;
    line1: string;
    line2?: string;
    city: string;
    state: string;
    pinCode: string;
    institution?: string;
  };
  notes: string;
  paymentMethod: "demo_online" | "cod";
  paymentStatus: string;
  fulfilmentStatus: FulfilmentStatus;
  trackingRef: string;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  taxIncludedPaise: number;
  totalPaise: number;
  unitCount: number;
  createdAt: string;
  updatedAt: string;
  items: {
    id: string;
    productId: string;
    variantId: string;
    sku: string;
    productName: string;
    variantLabel: string;
    unitPricePaise: number;
    qty: number;
    discountPercent: number;
    lineSubtotalPaise: number;
    lineDiscountPaise: number;
    lineTotalPaise: number;
  }[];
  events: {
    id: string;
    kind: string;
    status: string;
    message: string;
    actor: string;
    createdAt: string;
  }[];
}

function hydrateOrder(
  db: Database.Database,
  row: Record<string, unknown>
): FullOrderView {
  const id = String(row.id);
  const items = db
    .prepare(
      `SELECT id, product_id, variant_id, sku, product_name, variant_label,
              unit_price_paise, qty, discount_percent, line_subtotal_paise,
              line_discount_paise, line_total_paise
       FROM order_items WHERE order_id = ?`
    )
    .all(id) as Array<Record<string, unknown>>;

  const events = db
    .prepare(
      `SELECT id, kind, status, message, actor, created_at
       FROM order_events WHERE order_id = ? ORDER BY created_at ASC, rowid ASC`
    )
    .all(id) as Array<Record<string, unknown>>;

  return {
    id,
    orderNumber: String(row.order_number),
    userId: row.user_id ? String(row.user_id) : null,
    customerName: String(row.customer_name),
    customerEmail: String(row.customer_email),
    customerPhone: String(row.customer_phone),
    shippingAddress: JSON.parse(String(row.shipping_address_json)),
    notes: String(row.notes ?? ""),
    paymentMethod: String(row.payment_method) as "demo_online" | "cod",
    paymentStatus: String(row.payment_status),
    fulfilmentStatus: String(row.fulfilment_status) as FulfilmentStatus,
    trackingRef: String(row.tracking_ref ?? ""),
    subtotalPaise: Number(row.subtotal_paise),
    discountPaise: Number(row.discount_paise),
    shippingPaise: Number(row.shipping_paise),
    codFeePaise: Number(row.cod_fee_paise),
    taxIncludedPaise: Number(row.tax_included_paise),
    totalPaise: Number(row.total_paise),
    unitCount: Number(row.unit_count),
    createdAt: String(row.created_at),
    updatedAt: String(row.updated_at),
    items: items.map((it) => ({
      id: String(it.id),
      productId: String(it.product_id),
      variantId: String(it.variant_id),
      sku: String(it.sku),
      productName: String(it.product_name),
      variantLabel: String(it.variant_label),
      unitPricePaise: Number(it.unit_price_paise),
      qty: Number(it.qty),
      discountPercent: Number(it.discount_percent),
      lineSubtotalPaise: Number(it.line_subtotal_paise),
      lineDiscountPaise: Number(it.line_discount_paise),
      lineTotalPaise: Number(it.line_total_paise),
    })),
    events: events.map((ev) => ({
      id: String(ev.id),
      kind: String(ev.kind),
      status: String(ev.status),
      message: String(ev.message),
      actor: String(ev.actor),
      createdAt: String(ev.created_at),
    })),
  };
}

export function getAuthorizedOrderByNumber(
  db: Database.Database,
  orderNumber: string,
  auth: {
    guestToken?: string | null;
    userId?: string | null;
    isAdmin?: boolean;
  }
): FullOrderView | null {
  const row = db
    .prepare(`SELECT * FROM orders WHERE UPPER(order_number) = UPPER(?)`)
    .get(orderNumber.trim()) as Record<string, unknown> | undefined;

  if (!row) return null;

  if (auth.isAdmin) return hydrateOrder(db, row);
  if (auth.userId && row.user_id && String(row.user_id) === auth.userId) {
    return hydrateOrder(db, row);
  }
  if (
    auth.guestToken &&
    safeEqualHex(hashToken(auth.guestToken.trim()), String(row.guest_tracking_hash))
  ) {
    return hydrateOrder(db, row);
  }
  return null;
}

export function getAuthorizedOrderById(
  db: Database.Database,
  orderId: string,
  auth: {
    guestToken?: string | null;
    userId?: string | null;
    isAdmin?: boolean;
  }
): FullOrderView | null {
  const row = db
    .prepare(`SELECT * FROM orders WHERE id = ?`)
    .get(orderId) as Record<string, unknown> | undefined;
  if (!row) return null;
  if (auth.isAdmin) return hydrateOrder(db, row);
  if (auth.userId && row.user_id && String(row.user_id) === auth.userId) {
    return hydrateOrder(db, row);
  }
  if (
    auth.guestToken &&
    safeEqualHex(hashToken(auth.guestToken.trim()), String(row.guest_tracking_hash))
  ) {
    return hydrateOrder(db, row);
  }
  return null;
}

export function updateOrderFulfilmentStatus(
  db: Database.Database,
  input: {
    orderId: string;
    fulfilmentStatus: FulfilmentStatus;
    trackingRef?: string;
    note?: string;
    actorEmail: string;
  }
): FullOrderView | null {
  const tx = db.transaction(() => {
    const existing = db
      .prepare(`SELECT id, tracking_ref FROM orders WHERE id = ?`)
      .get(input.orderId) as { id: string; tracking_ref: string } | undefined;
    if (!existing) return null;

    const nextRef =
      input.trackingRef !== undefined ? input.trackingRef : existing.tracking_ref;

    db.prepare(
      `UPDATE orders SET fulfilment_status = ?, tracking_ref = ?, updated_at = datetime('now') WHERE id = ?`
    ).run(input.fulfilmentStatus, nextRef, input.orderId);

    const msg =
      input.note && input.note.trim().length > 0
        ? input.note.trim()
        : describeFulfilmentStatus(input.fulfilmentStatus);

    db.prepare(
      `INSERT INTO order_events (id, order_id, kind, status, message, actor) VALUES (?, ?, 'fulfilment', ?, ?, ?)`
    ).run(
      crypto.randomUUID(),
      input.orderId,
      input.fulfilmentStatus,
      nextRef ? `${msg} (Ref: ${nextRef})` : msg,
      input.actorEmail
    );

    const updated = db
      .prepare(`SELECT * FROM orders WHERE id = ?`)
      .get(input.orderId) as Record<string, unknown>;
    return hydrateOrder(db, updated);
  });

  return tx();
}

export function listOrdersForUser(
  db: Database.Database,
  userId: string
): FullOrderView[] {
  const rows = db
    .prepare(
      `SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC, rowid DESC`
    )
    .all(userId) as Array<Record<string, unknown>>;
  return rows.map((r) => hydrateOrder(db, r));
}

export function listAllOrders(db: Database.Database): FullOrderView[] {
  const rows = db
    .prepare(`SELECT * FROM orders ORDER BY created_at DESC, rowid DESC LIMIT 200`)
    .all() as Array<Record<string, unknown>>;
  return rows.map((r) => hydrateOrder(db, r));
}
