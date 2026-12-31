import { NextResponse } from "next/server";
import { z } from "zod";
import { calculateOrderTotals } from "@/lib/money";
import { cartLineSchema, getFirstZodError } from "@/lib/validation";
import { getDb } from "@/server/db";
import { isFeesDisabledForTest } from "@/server/env";

const repriceSchema = z.object({
  lines: z.array(cartLineSchema).max(40),
  paymentMethod: z.enum(["demo_online", "cod"]).optional().default("demo_online"),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = repriceSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: getFirstZodError(parsed.error) },
        { status: 400 }
      );
    }

    const db = getDb();
    const warnings: string[] = [];
    const validLines: Array<{
      variantId: string;
      productId: string;
      productSlug: string;
      imageUrl: string;
      sku: string;
      productName: string;
      variantLabel: string;
      unitPricePaise: number;
      stockQty: number;
      qty: number;
    }> = [];

    for (const line of parsed.data.lines) {
      const row = db
        .prepare(
          `
          SELECT v.id as variant_id, v.product_id, v.sku, v.label as variant_label,
                 v.price_paise, v.stock_qty, v.active as v_active,
                 p.name as product_name, p.slug as product_slug, p.image_url, p.active as p_active
          FROM product_variants v
          JOIN products p ON p.id = v.product_id
          WHERE v.id = ?
        `
        )
        .get(line.variantId) as
        | {
            variant_id: string;
            product_id: string;
            sku: string;
            variant_label: string;
            price_paise: number;
            stock_qty: number;
            v_active: number;
            product_name: string;
            product_slug: string;
            image_url: string;
            p_active: number;
          }
        | undefined;

      if (!row || !row.v_active || !row.p_active) {
        warnings.push(`One previously saved item is no longer active and was excluded.`);
        continue;
      }

      if (row.stock_qty === 0) {
        warnings.push(`${row.product_name} (${row.variant_label}) is currently out of stock.`);
      } else if (line.qty > row.stock_qty) {
        warnings.push(
          `${row.product_name} (${row.variant_label}) has only ${row.stock_qty} unit(s) available.`
        );
      }

      validLines.push({
        variantId: row.variant_id,
        productId: row.product_id,
        productSlug: row.product_slug,
        imageUrl: row.image_url,
        sku: row.sku,
        productName: row.product_name,
        variantLabel: row.variant_label,
        unitPricePaise: row.price_paise,
        stockQty: row.stock_qty,
        qty: line.qty,
      });
    }

    const totals = calculateOrderTotals(validLines, {
      paymentMethod: parsed.data.paymentMethod,
      disableFeesAndDiscounts: isFeesDisabledForTest(),
    });

    const enrichedLines = totals.lines.map((tl) => {
      const meta = validLines.find((v) => v.variantId === tl.variantId);
      return {
        ...tl,
        productSlug: meta?.productSlug ?? "",
        imageUrl: meta?.imageUrl ?? "/images/nila-specimen.webp",
        stockQty: meta?.stockQty ?? 0,
      };
    });

    return NextResponse.json({
      lines: enrichedLines,
      totals: { ...totals, lines: enrichedLines },
      warnings,
      feesDisabled: isFeesDisabledForTest(),
    });
  } catch {
    return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
  }
}
