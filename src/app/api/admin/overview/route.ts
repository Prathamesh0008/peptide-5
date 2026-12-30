import { NextResponse } from "next/server";
import { getCurrentUser } from "@/server/auth";
import { listAllOrders } from "@/server/orders";
import { listRecentOutboxPreviews } from "@/server/providers/mail";
import {
  getAdminStats,
  getAllBatchDocuments,
  getProducts,
  listEnquiries,
} from "@/server/queries";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (user.role !== "admin") {
    return NextResponse.json({ error: "Admin access required." }, { status: 403 });
  }

  return NextResponse.json({
    stats: getAdminStats(),
    products: getProducts({ includeInactive: true }),
    orders: listAllOrders(
      (await import("@/server/db")).getDb()
    ),
    documents: getAllBatchDocuments(),
    enquiries: listEnquiries(),
    outbox: listRecentOutboxPreviews(20),
  });
}
