import { NextResponse } from "next/server";
import { z } from "zod";
import { getFirstZodError } from "@/lib/validation";
import { getCurrentUser } from "@/server/auth";
import { getDb } from "@/server/db";
import { getAuthorizedOrderByNumber } from "@/server/orders";
import { checkRateLimit, getClientKey } from "@/server/rate-limit";

const lookupSchema = z.object({
  orderNumber: z.string().trim().min(4, "Enter your order number.").max(40),
  token: z.string().trim().max(120).optional().default(""),
});

export async function POST(request: Request) {
  const rl = checkRateLimit(getClientKey(request, "order_lookup"), 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Too many lookup attempts. Please wait a minute." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const parsed = lookupSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const user = await getCurrentUser();
    const order = getAuthorizedOrderByNumber(getDb(), parsed.data.orderNumber, {
      guestToken: parsed.data.token || null,
      userId: user?.id ?? null,
      isAdmin: user?.role === "admin",
    });

    if (!order) {
      return NextResponse.json(
        {
          error:
            "No matching order was found for that order number and tracking token.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Invalid lookup request." }, { status: 400 });
  }
}
