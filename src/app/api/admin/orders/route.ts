import { NextResponse } from "next/server";
import { adminOrderStatusSchema, getFirstZodError } from "@/lib/validation";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { updateOrderFulfilmentStatus } from "@/server/orders";
import { buildMailFooter, sendMailPreview } from "@/server/providers/mail";

export async function PATCH(request: Request) {
  const user = await getCurrentUser();
  if (!user || user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: user ? 403 : 401 });
  }

  try {
    const body = await request.json();
    const parsed = adminOrderStatusSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: getFirstZodError(parsed.error) }, { status: 400 });
    }

    const updated = updateOrderFulfilmentStatus(getDb(), {
      orderId: parsed.data.orderId,
      fulfilmentStatus: parsed.data.fulfilmentStatus,
      trackingRef: parsed.data.trackingRef,
      note: parsed.data.note,
      actorEmail: user.email,
    });

    if (!updated) {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }

    await sendMailPreview({
      kind: "order_status",
      to: updated.customerEmail,
      subject: `Order ${updated.orderNumber} status: ${updated.fulfilmentStatus}`,
      bodyText: [
        `Hello ${updated.customerName},`,
        "",
        `Order ${updated.orderNumber} fulfilment status is now: ${updated.fulfilmentStatus.toUpperCase()}.`,
        updated.trackingRef ? `Tracking reference: ${updated.trackingRef}` : "",
        parsed.data.note ? `Note: ${parsed.data.note}` : "",
        buildMailFooter(),
      ]
        .filter(Boolean)
        .join("\n"),
      meta: { orderNumber: updated.orderNumber, status: updated.fulfilmentStatus },
    });

    return NextResponse.json({ order: updated });
  } catch {
    return NextResponse.json({ error: "Could not update order status." }, { status: 500 });
  }
}
