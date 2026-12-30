import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getFirstZodError } from "@/lib/validation";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { getAuthorizedOrderById } from "@/server/orders";
import { applySimulatedPaymentEvent } from "@/server/providers/payment";

const simSchema = z.object({
  orderId: z.string().trim().min(1),
  outcome: z.enum(["succeeded", "failed", "cancelled"]),
  guestTrackingToken: z.string().trim().optional().nullable(),
  eventKey: z.string().trim().min(4).max(120).optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = simSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const db = getDb();
    const authorized = getAuthorizedOrderById(db, parsed.data.orderId, {
      guestToken: parsed.data.guestTrackingToken,
      userId: user?.id ?? null,
      isAdmin: user?.role === "admin",
    });

    if (!authorized) {
      return NextResponse.json(
        { error: "Order not found or access denied." },
        { status: 403 }
      );
    }

    const providerEventId =
      parsed.data.eventKey ||
      `sim-${authorized.id}-${parsed.data.outcome}-${crypto.randomBytes(4).toString("hex")}`;

    const result = applySimulatedPaymentEvent(db, {
      orderId: authorized.id,
      outcome: parsed.data.outcome,
      providerEventId,
      expectedAmountPaise: authorized.totalPaise,
    });

    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    const updated = getAuthorizedOrderById(db, authorized.id, {
      guestToken: parsed.data.guestTrackingToken,
      userId: user?.id ?? null,
      isAdmin: user?.role === "admin",
    });

    return NextResponse.json({
      paymentStatus: result.paymentStatus,
      duplicate: result.duplicate,
      order: updated,
    });
  } catch {
    return NextResponse.json({ error: "Payment simulation failed." }, { status: 500 });
  }
}
