import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { PackPriceComparison } from "@/features/tools/PackPriceComparison";
import { getProducts } from "@/server/queries";

export const dynamic = "force-dynamic";
export const metadata: Metadata = { title: "Pack-Price Comparison" };

export default function PackCalculatorPage() {
  return (
    <section className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Pack pricing" }]} />
      <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-ink-muted">Volume Tier Utility</p>
      <h1 className="mt-2 font-serif text-4xl text-indigo sm:text-5xl">Pack-price comparison</h1>
      <p className="mt-2 mb-8 max-w-2xl text-sm text-ink-muted">
        Compare INR unit pricing and inclusive 18% GST share across 1, 3 (-5%), 5 (-10%) and 10 (-20%) pack tiers. This tool intentionally excludes personal dosing, preparation instructions and treatment advice.
      </p>
      <PackPriceComparison products={getProducts()} />
    </section>
  );
}
