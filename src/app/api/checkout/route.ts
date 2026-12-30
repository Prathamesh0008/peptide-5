import { NextResponse } from "next/server";
import { formatInr } from "@/lib/money";
import { checkoutSchema, getFirstZodError } from "@/lib/validation";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { createOrderAtomic } from "@/server/orders";
import { buildMailFooter, sendMailPreview } from "@/server/providers/mail";
import { getPaymentAdapterStatus } from "@/server/providers/payment";
import { checkRateLimit, getClientKey } from "@/server/rate-limit";

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "checkout"), 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many checkout attempts. Please wait a moment." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = checkoutSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const adapter = getPaymentAdapterStatus();
    if (parsed.data.paymentMethod === "demo_online" && !adapter.demoEnabled) {
      return NextResponse.json(
        { error: "Demo payment simulator is disabled in this environment." },
        { status: 403 }
      );
    }
    if (parsed.data.paymentMethod === "cod" && !adapter.codEnabled) {
      return NextResponse.json(
        { error: "Cash-on-delivery demo mode is disabled in this environment." },
        { status: 403 }
      );
    }

    const user = await getCurrentUser();
    const db = getDb();
    const result = createOrderAtomic(db, {
      idempotencyKey: parsed.data.idempotencyKey,
      paymentMethod: parsed.data.paymentMethod,
      userId: user?.id ?? null,
      address: parsed.data.address,
      lines: parsed.data.lines,
      notes: parsed.data.notes,
    });

    if (!result.ok) {
      const status = result.code === "OUT_OF_STOCK" ? 409 : 400;
      return NextResponse.json({ error: result.error, code: result.code }, { status });
    }

    if (!result.order.duplicate) {
      const lineSummary = result.order.totals.lines
        .map(
          (l) =>
            `- ${l.productName} (${l.variantLabel}) × ${l.qty}: ${formatInr(l.lineTotalPaise)}`
        )
        .join("\n");

      await sendMailPreview({
        kind: "order_confirmation",
        to: parsed.data.address.email,
        subject: `Order ${result.order.orderNumber} recorded (Demo)`,
        bodyText: [
          `Hello ${parsed.data.address.fullName},`,
          "",
          `Your demo order ${result.order.orderNumber} has been saved.`,
          `Payment method: ${result.order.paymentMethod === "cod" ? "Cash on Delivery (demo)" : "Local Payment Simulator"}`,
          `Payment status: ${result.order.paymentStatus}`,
          `Fulfilment status: ${result.order.fulfilmentStatus}`,
          "",
          "Items:",
          lineSummary,
          "",
          `Total: ${formatInr(result.order.totals.totalPaise)} (${result.order.totals.unitCount} unit(s))`,
          result.order.guestTrackingToken
            ? `Guest tracking token: ${result.order.guestTrackingToken}`
            : "",
          buildMailFooter(),
        ].join("\n"),
        meta: {
          orderNumber: result.order.orderNumber,
          totalPaise: result.order.totals.totalPaise,
        },
      });
    }

    return NextResponse.json({ order: result.order }, { status: result.order.duplicate ? 200 : 201 });
  } catch {
    return NextResponse.json({ error: "Could not process checkout." }, { status: 500 });
  }
}
