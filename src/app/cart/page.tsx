import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/Breadcrumbs";
import { CartPageClient } from "@/features/cart/CartPageClient";

export const metadata: Metadata = {
  title: "Cart",
  robots: { index: false, follow: false },
};

export default function CartPage() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <Breadcrumbs items={[{ label: "Cart" }]} />
      <h1 className="mb-8 font-serif text-2xl font-semibold text-indigo sm:text-5xl">
        Your cart
      </h1>
      <CartPageClient />
    </section>
  );
}
