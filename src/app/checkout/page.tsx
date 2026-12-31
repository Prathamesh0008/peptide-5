import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CheckoutClient } from "@/features/checkout/CheckoutClient";
import { getPaymentAdapterStatus } from "@/server/providers/payment";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Demo Checkout",
  robots: { index: false, follow: false },
};

export default function CheckoutPage() {
  const adapter = getPaymentAdapterStatus();
  return (
    <section className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs
        items={[
          { label: "Cart", href: "/cart" },
          { label: "Checkout" },
        ]}
      />
      <h1 className="mb-2 font-serif text-2xl font-semibold text-indigo sm:text-5xl">
        Demo checkout
      </h1>
      <p className="mb-8 text-base text-indigo-muted">
        Uses server-verified integer paise totals, Indian PIN & mobile validation, and a local payment simulator. No card details are collected.
      </p>
      <CheckoutClient
        demoEnabled={adapter.demoEnabled}
        codEnabled={adapter.codEnabled}
      />
    </section>
  );
}
