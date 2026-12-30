import { siteConfig, type VolumeTier } from "@/config/site";

export interface PricedLineInput {
  variantId: string;
  productId: string;
  sku: string;
  productName: string;
  variantLabel: string;
  unitPricePaise: number;
  qty: number;
}

export interface PricedLineResult extends PricedLineInput {
  discountPercent: number;
  lineSubtotalPaise: number;
  lineDiscountPaise: number;
  lineTotalPaise: number;
  effectiveUnitPricePaise: number;
}

export interface OrderPricingOptions {
  paymentMethod?: "demo_online" | "cod";
  disableFeesAndDiscounts?: boolean;
  pricing?: typeof siteConfig.pricing;
}

export interface OrderTotals {
  lines: PricedLineResult[];
  unitCount: number;
  subtotalPaise: number;
  discountPaise: number;
  shippingPaise: number;
  codFeePaise: number;
  taxIncludedPaise: number;
  totalPaise: number;
  freeShippingGapPaise: number;
}

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 2,
});

const inrWholeFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});

export function formatInr(paise: number): string {
  const safe = Number.isFinite(paise) ? Math.round(paise) : 0;
  const rupees = safe / 100;
  return Number.isInteger(rupees)
    ? inrWholeFormatter.format(rupees)
    : inrFormatter.format(rupees);
}

export function getTierForQty(
  qty: number,
  tiers: VolumeTier[] = siteConfig.pricing.volumeTiers
): VolumeTier {
  const sorted = [...tiers].sort((a, b) => b.minQty - a.minQty);
  return (
    sorted.find((t) => qty >= t.minQty) ?? {
      minQty: 1,
      discountPercent: 0,
      label: "Single pack",
    }
  );
}

export function calculateOrderTotals(
  inputLines: PricedLineInput[],
  options: OrderPricingOptions = {}
): OrderTotals {
  const pricing = options.pricing ?? siteConfig.pricing;
  const disable = Boolean(options.disableFeesAndDiscounts);
  const paymentMethod = options.paymentMethod ?? "demo_online";

  let unitCount = 0;
  let subtotalPaise = 0;
  let discountPaise = 0;

  const lines: PricedLineResult[] = inputLines.map((line) => {
    const qty = Math.max(0, Math.floor(line.qty));
    const unitPricePaise = Math.max(0, Math.round(line.unitPricePaise));
    const lineSubtotalPaise = unitPricePaise * qty;
    const tier = disable
      ? { minQty: 1, discountPercent: 0, label: "Single pack" }
      : getTierForQty(qty, pricing.volumeTiers);
    const lineDiscountPaise = Math.round(
      (lineSubtotalPaise * tier.discountPercent) / 100
    );
    const lineTotalPaise = lineSubtotalPaise - lineDiscountPaise;
    const effectiveUnitPricePaise =
      qty > 0 ? Math.round(lineTotalPaise / qty) : unitPricePaise;

    unitCount += qty;
    subtotalPaise += lineSubtotalPaise;
    discountPaise += lineDiscountPaise;

    return {
      ...line,
      qty,
      unitPricePaise,
      discountPercent: tier.discountPercent,
      lineSubtotalPaise,
      lineDiscountPaise,
      lineTotalPaise,
      effectiveUnitPricePaise,
    };
  });

  const discountedSubtotal = subtotalPaise - discountPaise;
  const shippingPaise =
    disable || discountedSubtotal === 0
      ? 0
      : discountedSubtotal >= pricing.freeShippingThresholdPaise
        ? 0
        : pricing.standardShippingPaise;
  const codFeePaise =
    disable || discountedSubtotal === 0
      ? 0
      : paymentMethod === "cod"
        ? pricing.codFeePaise
        : 0;
  const totalPaise = discountedSubtotal + shippingPaise + codFeePaise;
  const taxIncludedPaise = pricing.gstInclusive
    ? Math.round(
        (discountedSubtotal * pricing.gstRatePercent) /
          (100 + pricing.gstRatePercent)
      )
    : 0;
  const freeShippingGapPaise = disable
    ? 0
    : Math.max(0, pricing.freeShippingThresholdPaise - discountedSubtotal);

  return {
    lines,
    unitCount,
    subtotalPaise,
    discountPaise,
    shippingPaise,
    codFeePaise,
    taxIncludedPaise,
    totalPaise,
    freeShippingGapPaise,
  };
}
